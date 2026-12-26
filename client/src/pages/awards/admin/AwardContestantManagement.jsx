
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Award,
  Plus,
  Search,
  RefreshCw,
  Users,
  Pencil,
  Trash2,
  X,
  Save,
  CheckCircle2,
  AlertCircle,
  MapPin,
  ShieldCheck,
  UserCheck,
  UserX,
  ImagePlus,
  Image,
} from "lucide-react";

import {
  getAdminAwardById,
  addAwardContestant,
  updateAwardContestant,
  removeAwardContestant,
} from "../../../services/awardService";

import "./AwardContestantManagement.css";

/* ==========================================================
   CONSTANTS
========================================================== */

const COASTAL_COUNTIES = [
  "Mombasa",
  "Kwale",
  "Kilifi",
  "Tana River",
  "Lamu",
  "Taita Taveta",
];

const INITIAL_FORM = {
  member: "",
  fullName: "",
  position: "",
  county: "",
  profilePhoto: "",
  description: "",
  displayOrder: 0,
  status: "active",
};

const MAX_PHOTO_SIZE = 10 * 1024 * 1024;

const ALLOWED_PHOTO_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

/* ==========================================================
   HELPERS
========================================================== */

const getResponseData = (response) =>
  response?.data?.data ?? response?.data ?? response ?? null;

const getErrorMessage = (error) =>
  error?.response?.data?.message ||
  error?.message ||
  "Something went wrong. Please try again.";

const getInitials = (name = "") =>
  name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "JC";

const getMemberId = (member) => {
  if (!member) return "";

  if (typeof member === "string") return member;

  return member._id || member.id || "";
};

/* ==========================================================
   COMPONENT
========================================================== */

function AwardContestantManagement() {
  const { awardId, categoryId } = useParams();
  const navigate = useNavigate();

  const [award, setAward] = useState(null);
  const [category, setCategory] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [removingId, setRemovingId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [showForm, setShowForm] = useState(false);
  const [editingContestantId, setEditingContestantId] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);

  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const [photoRemoved, setPhotoRemoved] = useState(false);

  const isEditing = Boolean(editingContestantId);

  /* --------------------------------------------------------
     LOAD AWARD AND CATEGORY
  -------------------------------------------------------- */

  const loadAward = useCallback(async () => {
    if (!awardId || !categoryId) {
      setError("The Awards Event or category ID is missing.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await getAdminAwardById(awardId);
      const awardData = getResponseData(response);

      if (!awardData?._id) {
        throw new Error("Unable to retrieve the Awards Event.");
      }

      const categoryData = (awardData.categories || []).find(
        (item) => String(item._id) === String(categoryId)
      );

      if (!categoryData) {
        throw new Error(
          "The requested award category could not be found."
        );
      }

      setAward(awardData);
      setCategory(categoryData);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [awardId, categoryId]);

  useEffect(() => {
    loadAward();
  }, [loadAward]);

  /* --------------------------------------------------------
     PHOTO PREVIEW CLEANUP
  -------------------------------------------------------- */

  useEffect(() => {
    return () => {
      if (photoPreview?.startsWith("blob:")) {
        URL.revokeObjectURL(photoPreview);
      }
    };
  }, [photoPreview]);

  /* --------------------------------------------------------
     CONTESTANT DATA
  -------------------------------------------------------- */

  const contestants = useMemo(
    () => category?.contestants || [],
    [category]
  );

  const filteredContestants = useMemo(() => {
    const query = search.trim().toLowerCase();

    return contestants.filter((contestant) => {
      const matchesSearch =
        !query ||
        String(contestant.fullName || "").toLowerCase().includes(query) ||
        String(contestant.position || "").toLowerCase().includes(query) ||
        String(contestant.county || "").toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "all" ||
        contestant.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [contestants, search, statusFilter]);

  const summary = useMemo(
    () => ({
      total: contestants.length,
      active: contestants.filter(
        (contestant) => contestant.status === "active"
      ).length,
      inactive: contestants.filter(
        (contestant) => contestant.status === "inactive"
      ).length,
    }),
    [contestants]
  );

  /* --------------------------------------------------------
     FORM HANDLING
  -------------------------------------------------------- */

  const resetForm = () => {
    setForm({
      ...INITIAL_FORM,
      displayOrder: contestants.length + 1,
    });

    setPhotoFile(null);
    setPhotoPreview("");
    setPhotoRemoved(false);

    setEditingContestantId(null);
    setShowForm(false);
  };

  const openCreateForm = () => {
    setError("");
    setSuccess("");

    setEditingContestantId(null);

    setForm({
      ...INITIAL_FORM,
      displayOrder: contestants.length + 1,
    });

    setPhotoFile(null);
    setPhotoPreview("");
    setPhotoRemoved(false);

    setShowForm(true);
  };

  const openEditForm = (contestant) => {
    setError("");
    setSuccess("");

    setEditingContestantId(contestant._id);

    setForm({
      member: getMemberId(contestant.member),
      fullName: contestant.fullName || "",
      position: contestant.position || "",
      county: contestant.county || "",
      profilePhoto: contestant.profilePhoto || "",
      description: contestant.description || "",
      displayOrder: Number(contestant.displayOrder ?? 0),
      status: contestant.status || "active",
    });

    setPhotoFile(null);
    setPhotoPreview(contestant.profilePhoto || "");
    setPhotoRemoved(false);

    setShowForm(true);
  };

  const handleFormChange = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  /* --------------------------------------------------------
     PHOTO HANDLING
  -------------------------------------------------------- */

  const handlePhotoChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!ALLOWED_PHOTO_TYPES.includes(file.type)) {
      setError("Please select a JPG, PNG, or WebP image.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_PHOTO_SIZE) {
      setError("The contestant photo must not exceed 10MB.");
      event.target.value = "";
      return;
    }

    setError("");
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
    setPhotoRemoved(false);
  };

  const handleRemovePhoto = () => {
    setPhotoFile(null);
    setPhotoPreview("");
    setPhotoRemoved(true);

    setForm((current) => ({
      ...current,
      profilePhoto: "",
    }));

    const fileInput = document.getElementById(
      "contestant-profile-photo"
    );

    if (fileInput) {
      fileInput.value = "";
    }
  };

  /* --------------------------------------------------------
     SAVE CONTESTANT
  -------------------------------------------------------- */

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    const fullName = form.fullName.trim();
    const displayOrder = Number(form.displayOrder);

    if (!fullName) {
      setError("Please enter the contestant's full name.");
      return;
    }

    if (!Number.isInteger(displayOrder) || displayOrder < 0) {
      setError(
        "Display order must be a whole number of zero or greater."
      );
      return;
    }

    const contestantData = new FormData();

    contestantData.append("fullName", fullName);
    contestantData.append("position", form.position.trim());
    contestantData.append("county", form.county);
    contestantData.append(
      "description",
      form.description.trim()
    );
    contestantData.append(
      "displayOrder",
      String(displayOrder)
    );

    if (form.member.trim()) {
      contestantData.append("member", form.member.trim());
    }

    if (isEditing) {
      contestantData.append("status", form.status);
    }

    if (photoFile) {
      contestantData.append("photo", photoFile);
    } else if (photoRemoved) {
      contestantData.append("profilePhoto", "");
    } else if (isEditing && form.profilePhoto) {
      contestantData.append(
        "profilePhoto",
        form.profilePhoto
      );
    }

    setSaving(true);

    try {
      if (isEditing) {
        await updateAwardContestant(
          awardId,
          categoryId,
          editingContestantId,
          contestantData
        );

        setSuccess(
          "Contestant details updated successfully."
        );
      } else {
        await addAwardContestant(
          awardId,
          categoryId,
          contestantData
        );

        setSuccess("Contestant added successfully.");
      }

      resetForm();
      await loadAward();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  /* --------------------------------------------------------
     REMOVE CONTESTANT
  -------------------------------------------------------- */

  const handleRemoveContestant = async (contestant) => {
    const confirmed = window.confirm(
      `Remove ${contestant.fullName} from this award category?`
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");
    setRemovingId(contestant._id);

    try {
      await removeAwardContestant(
        awardId,
        categoryId,
        contestant._id
      );

      setSuccess(
        `${contestant.fullName} was removed successfully.`
      );

      await loadAward();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setRemovingId(null);
    }
  };

  /* --------------------------------------------------------
     LOADING STATE
  -------------------------------------------------------- */

  if (loading) {
    return (
      <div className="award-contestant-page">
        <div className="acm-state">
          <RefreshCw size={25} className="acm-spinning" />
          <p>Loading contestants...</p>
        </div>
      </div>
    );
  }

  /* --------------------------------------------------------
     ERROR STATE
  -------------------------------------------------------- */

  if (!award || !category) {
    return (
      <div className="award-contestant-page">
        <div className="acm-error-state">
          <AlertCircle size={30} />
          <h2>Unable to load category</h2>
          <p>
            {error || "The requested category could not be found."}
          </p>

          <button
            type="button"
            className="acm-button primary"
            onClick={() => navigate(`/admin/awards/${awardId}`)}
          >
            <ArrowLeft size={17} />
            Back to Event
          </button>
        </div>
      </div>
    );
  }

  /* --------------------------------------------------------
     PAGE
  -------------------------------------------------------- */

  return (
    <div className="award-contestant-page">
      {/* HEADER */}

      <div className="acm-header">
        <div className="acm-heading">
          <div className="acm-heading-icon">
            <Users size={25} />
          </div>

          <div>
            <span className="acm-eyebrow">
              JVP CONNECT / SECRETARIAT / AWARDS
            </span>

            <h1>Contestant Management</h1>

            <p>
              Select, add and manage contestants for this award category.
            </p>
          </div>
        </div>

        <div className="acm-header-actions">
          <button
            type="button"
            className="acm-button secondary"
            onClick={loadAward}
            disabled={loading || saving}
          >
            <RefreshCw
              size={16}
              className={loading ? "acm-spinning" : ""}
            />
            Refresh
          </button>

          <button
            type="button"
            className="acm-button primary"
            onClick={openCreateForm}
            disabled={saving}
          >
            <Plus size={17} />
            Add Contestant
          </button>
        </div>
      </div>

      {/* BREADCRUMB */}

      <div className="acm-breadcrumb">
        <Link to="/admin/awards">Awards</Link>
        <span>/</span>

        <Link to={`/admin/awards/${awardId}`}>
          {award.title}
        </Link>

        <span>/</span>
        <strong>{category.name}</strong>
      </div>

      {/* CATEGORY CONTEXT */}

      <section className="acm-category-context">
        <div className="acm-category-icon">
          <Award size={23} />
        </div>

        <div className="acm-category-info">
          <span>MANAGING CONTESTANTS FOR</span>
          <h2>{category.name}</h2>
          <p>
            {award.title} · {award.year}
          </p>
        </div>

        <span className={`acm-status ${category.status}`}>
          {category.status}
        </span>
      </section>

      {/* ALERTS */}

      {error && (
        <div className="acm-alert error" role="alert">
          <AlertCircle size={18} />
          <span>{error}</span>

          <button
            type="button"
            aria-label="Dismiss error"
            onClick={() => setError("")}
          >
            <X size={17} />
          </button>
        </div>
      )}

      {success && (
        <div className="acm-alert success" role="status">
          <CheckCircle2 size={18} />
          <span>{success}</span>

          <button
            type="button"
            aria-label="Dismiss message"
            onClick={() => setSuccess("")}
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* SUMMARY */}

      <section className="acm-summary">
        <div className="acm-summary-card">
          <div className="acm-summary-icon total">
            <Users size={20} />
          </div>

          <div>
            <span>Total Contestants</span>
            <strong>{summary.total}</strong>
          </div>
        </div>

        <div className="acm-summary-card">
          <div className="acm-summary-icon active">
            <UserCheck size={20} />
          </div>

          <div>
            <span>Active</span>
            <strong>{summary.active}</strong>
          </div>
        </div>

        <div className="acm-summary-card">
          <div className="acm-summary-icon inactive">
            <UserX size={20} />
          </div>

          <div>
            <span>Inactive</span>
            <strong>{summary.inactive}</strong>
          </div>
        </div>
      </section>

      {/* ADD / EDIT FORM */}

      {showForm && (
        <section className="acm-form-panel">
          <div className="acm-form-header">
            <div>
              <span className="acm-section-eyebrow">
                CONTESTANT DETAILS
              </span>

              <h2>
                {isEditing
                  ? "Edit Contestant"
                  : "Add Selected Contestant"}
              </h2>

              <p>
                Enter the contestant's information below.
              </p>
            </div>

            <button
              type="button"
              className="acm-icon-button"
              onClick={resetForm}
              disabled={saving}
              aria-label="Close form"
            >
              <X size={19} />
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="acm-fields">
              <label className="acm-field">
                <span>
                  Full Name <b>*</b>
                </span>

                <input
                  type="text"
                  name="fullName"
                  value={form.fullName}
                  onChange={handleFormChange}
                  placeholder="Enter contestant's full name"
                  maxLength={160}
                  required
                  disabled={saving}
                />
              </label>

              <label className="acm-field">
                <span>Position / Recognition</span>

                <input
                  type="text"
                  name="position"
                  value={form.position}
                  onChange={handleFormChange}
                  placeholder="e.g. Youth Entrepreneur"
                  maxLength={160}
                  disabled={saving}
                />
              </label>

              <label className="acm-field">
                <span>County</span>

                <select
                  name="county"
                  value={form.county}
                  onChange={handleFormChange}
                  disabled={saving}
                >
                  <option value="">Select county</option>

                  {COASTAL_COUNTIES.map((county) => (
                    <option key={county} value={county}>
                      {county}
                    </option>
                  ))}
                </select>
              </label>

              <label className="acm-field">
                <span>JVP Member ID (Optional)</span>

                <input
                  type="text"
                  name="member"
                  value={form.member}
                  onChange={handleFormChange}
                  placeholder="Enter Member record ID"
                  disabled={saving}
                />

                <small>
                  Leave blank for a contestant who is not being linked
                  to a Member record.
                </small>
              </label>

              {/* PHOTO UPLOAD */}

              <div className="acm-field full acm-photo-field">
                <span>Contestant Profile Photo</span>

                <div className="acm-photo-upload">
                  <div className="acm-photo-preview">
                    {photoPreview ? (
                      <img
                        src={photoPreview}
                        alt="Contestant profile preview"
                      />
                    ) : (
                      <div className="acm-photo-placeholder">
                        <Image size={30} />
                        <span>No photo selected</span>
                      </div>
                    )}
                  </div>

                  <div className="acm-photo-upload-controls">
                    <label
                      htmlFor="contestant-profile-photo"
                      className="acm-button secondary acm-photo-select"
                    >
                      <ImagePlus size={17} />
                      Choose Photo
                    </label>

                    <input
                      id="contestant-profile-photo"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handlePhotoChange}
                      disabled={saving}
                      hidden
                    />

                    {photoPreview && (
                      <button
                        type="button"
                        className="acm-button secondary"
                        onClick={handleRemovePhoto}
                        disabled={saving}
                      >
                        <Trash2 size={16} />
                        Remove Photo
                      </button>
                    )}

                    <small>
                      JPG, PNG or WebP. Maximum file size: 10MB.
                    </small>

                    {photoFile && (
                      <small className="acm-photo-filename">
                        Selected: {photoFile.name}
                      </small>
                    )}

                    {isEditing &&
                      !photoFile &&
                      photoPreview &&
                      !photoRemoved && (
                        <small>
                          Current profile photo. Choose another image
                          to replace it.
                        </small>
                      )}
                  </div>
                </div>
              </div>

              <label className="acm-field full">
                <span>Contestant Description</span>

                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleFormChange}
                  placeholder="Briefly describe the contestant and their achievements..."
                  rows={4}
                  maxLength={1500}
                  disabled={saving}
                />
              </label>

              <label className="acm-field">
                <span>Display Order</span>

                <input
                  type="number"
                  name="displayOrder"
                  value={form.displayOrder}
                  onChange={handleFormChange}
                  min="0"
                  step="1"
                  disabled={saving}
                />

                <small>Lower numbers appear first.</small>
              </label>

              {isEditing && (
                <label className="acm-field">
                  <span>Contestant Status</span>

                  <select
                    name="status"
                    value={form.status}
                    onChange={handleFormChange}
                    disabled={saving}
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </label>
              )}
            </div>

            <div className="acm-form-footer">
              <span className="acm-required-note">
                <b>*</b> Required field
              </span>

              <div className="acm-form-actions">
                <button
                  type="button"
                  className="acm-button secondary"
                  onClick={resetForm}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="acm-button primary"
                  disabled={saving}
                >
                  {saving ? (
                    <>
                      <RefreshCw
                        size={16}
                        className="acm-spinning"
                      />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save size={16} />
                      {isEditing ? "Save Changes" : "Add Contestant"}
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        </section>
      )}

      {/* CONTESTANTS LIST */}

      <section className="acm-contestants-section">
        <div className="acm-list-header">
          <div>
            <h2>Selected Contestants</h2>

            <p>
              Manage the contestants who will appear under this category.
            </p>
          </div>

          <div className="acm-list-filters">
            <div className="acm-search">
              <Search size={16} />

              <input
                type="search"
                placeholder="Search contestants..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              aria-label="Filter contestants by status"
            >
              <option value="all">All statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>

        {filteredContestants.length === 0 ? (
          <div className="acm-empty">
            <div className="acm-empty-icon">
              <Users size={30} />
            </div>

            <h3>
              {contestants.length === 0
                ? "No contestants added yet"
                : "No matching contestants"}
            </h3>

            <p>
              {contestants.length === 0
                ? "Start by manually adding the selected contestants for this category."
                : "Try changing your search or status filter."}
            </p>

            {contestants.length === 0 && (
              <button
                type="button"
                className="acm-button primary"
                onClick={openCreateForm}
              >
                <Plus size={17} />
                Add First Contestant
              </button>
            )}
          </div>
        ) : (
          <div className="acm-contestants-grid">
            {filteredContestants.map((contestant) => {
              const isRemoving = removingId === contestant._id;

              return (
                <article
                  className="acm-contestant-card"
                  key={contestant._id}
                >
                  <div className="acm-contestant-top">
                    <div className="acm-avatar">
                      {contestant.profilePhoto ? (
                        <img
                          src={contestant.profilePhoto}
                          alt={contestant.fullName}
                          onError={(event) => {
                            const parent =
                              event.currentTarget.parentElement;

                            event.currentTarget.remove();

                            if (parent && !parent.querySelector("span")) {
                              const fallback =
                                document.createElement("span");

                              fallback.textContent = getInitials(
                                contestant.fullName
                              );

                              parent.appendChild(fallback);
                            }
                          }}
                        />
                      ) : (
                        <span>
                          {getInitials(contestant.fullName)}
                        </span>
                      )}
                    </div>

                    <span
                      className={`acm-contestant-status ${contestant.status}`}
                    >
                      {contestant.status || "active"}
                    </span>
                  </div>

                  <div className="acm-contestant-details">
                    <h3>{contestant.fullName}</h3>

                    <p className="acm-contestant-position">
                      {contestant.position || "Position not specified"}
                    </p>

                    {contestant.county && (
                      <div className="acm-contestant-meta">
                        <MapPin size={14} />
                        <span>{contestant.county} County</span>
                      </div>
                    )}

                    {contestant.member && (
                      <div className="acm-contestant-meta member">
                        <ShieldCheck size={14} />
                        <span>Linked to JVP Member</span>
                      </div>
                    )}

                    {contestant.description && (
                      <p className="acm-contestant-description">
                        {contestant.description}
                      </p>
                    )}
                  </div>

                  <div className="acm-contestant-footer">
                    <button
                      type="button"
                      className="acm-action-button edit"
                      onClick={() => openEditForm(contestant)}
                      disabled={saving || Boolean(removingId)}
                    >
                      <Pencil size={15} />
                      Edit
                    </button>

                    <button
                      type="button"
                      className="acm-action-button remove"
                      onClick={() => handleRemoveContestant(contestant)}
                      disabled={saving || Boolean(removingId)}
                    >
                      {isRemoving ? (
                        <RefreshCw
                          size={15}
                          className="acm-spinning"
                        />
                      ) : (
                        <Trash2 size={15} />
                      )}

                      {isRemoving ? "Removing..." : "Remove"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* FOOTER NAVIGATION */}

      <div className="acm-page-footer">
        <Link
          to={`/admin/awards/${awardId}`}
          className="acm-back-link"
        >
          <ArrowLeft size={16} />
          Back to Award Management
        </Link>
      </div>
    </div>
  );
}

export default AwardContestantManagement;
