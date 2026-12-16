
import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  Award,
  ArrowLeft,
  Save,
  RefreshCw,
  Layers3,
  AlertCircle,
  CheckCircle2,
  X,
} from "lucide-react";

import {
  getAdminAwardById,
  createAwardCategory,
  updateAwardCategory,
} from "../../../services/awardService";

import "./AwardCategoryForm.css";

/* ==========================================================
   HELPERS
========================================================== */

const getResponseData = (response) =>
  response?.data?.data ?? response?.data ?? response ?? null;

const getErrorMessage = (error) =>
  error?.response?.data?.message ||
  error?.message ||
  "Something went wrong. Please try again.";

const INITIAL_FORM = {
  name: "",
  description: "",
  icon: "",
  displayOrder: 0,
  status: "draft",
};

/* ==========================================================
   COMPONENT
========================================================== */

function AwardCategoryForm() {
  const { awardId, categoryId } = useParams();
  const navigate = useNavigate();

  const isEditing = Boolean(categoryId);

  const [award, setAward] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  /* --------------------------------------------------------
     LOAD AWARD AND CATEGORY
  -------------------------------------------------------- */

  const loadAward = useCallback(async () => {
    if (!awardId) {
      setError("The Awards Event ID is missing.");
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

      setAward(awardData);

      if (isEditing) {
        const category = (awardData.categories || []).find(
          (item) => String(item._id) === String(categoryId)
        );

        if (!category) {
          throw new Error("The requested award category was not found.");
        }

        setForm({
          name: category.name || "",
          description: category.description || "",
          icon: category.icon || "",
          displayOrder: Number(category.displayOrder ?? 0),
          status: category.status || "draft",
        });
      } else {
        setForm({
          ...INITIAL_FORM,
          displayOrder: (awardData.categories || []).length + 1,
        });
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [awardId, categoryId, isEditing]);

  useEffect(() => {
    loadAward();
  }, [loadAward]);

  /* --------------------------------------------------------
     FORM HANDLING
  -------------------------------------------------------- */

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: name === "displayOrder" ? value : value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    const name = form.name.trim();
    const description = form.description.trim();
    const icon = form.icon.trim();
    const displayOrder = Number(form.displayOrder);

    if (!name) {
      setError("Please enter a category name.");
      return;
    }

    if (
      !Number.isInteger(displayOrder) ||
      displayOrder < 0
    ) {
      setError("Display order must be a whole number of zero or greater.");
      return;
    }

    const categoryData = {
      name,
      description,
      icon,
      displayOrder,
    };

    if (isEditing) {
      categoryData.status = form.status;
    }

    setSaving(true);

    try {
      if (isEditing) {
        await updateAwardCategory(
          awardId,
          categoryId,
          categoryData
        );

        setSuccess("Award category updated successfully.");
      } else {
        await createAwardCategory(awardId, categoryData);

        setSuccess("Award category created successfully.");
      }

      navigate(`/admin/awards/${awardId}`, {
        state: {
          successMessage: isEditing
            ? "Award category updated successfully."
            : "Award category created successfully.",
        },
      });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    if (saving) return;

    navigate(`/admin/awards/${awardId}`);
  };

  /* --------------------------------------------------------
     LOADING STATE
  -------------------------------------------------------- */

  if (loading) {
    return (
      <div className="award-category-form-page">
        <div className="acf-state">
          <RefreshCw size={25} className="acf-spinning" />
          <p>Loading category information...</p>
        </div>
      </div>
    );
  }

  /* --------------------------------------------------------
     ERROR STATE
  -------------------------------------------------------- */

  if (!award) {
    return (
      <div className="award-category-form-page">
        <div className="acf-error-state">
          <AlertCircle size={30} />
          <h2>Unable to load Awards Event</h2>
          <p>{error || "The requested Awards Event could not be found."}</p>

          <button
            type="button"
            className="acf-button primary"
            onClick={() => navigate("/admin/awards")}
          >
            <ArrowLeft size={17} />
            Back to Awards
          </button>
        </div>
      </div>
    );
  }

  /* --------------------------------------------------------
     PAGE
  -------------------------------------------------------- */

  return (
    <div className="award-category-form-page">
      {/* HEADER */}

      <div className="acf-header">
        <div className="acf-heading">
          <div className="acf-heading-icon">
            <Layers3 size={25} />
          </div>

          <div>
            <span className="acf-eyebrow">
              JVP CONNECT / SECRETARIAT / AWARDS
            </span>

            <h1>
              {isEditing ? "Edit Award Category" : "Create Award Category"}
            </h1>

            <p>
              {isEditing
                ? "Update the details and settings of this award category."
                : "Add a new category to your Awards Event."}
            </p>
          </div>
        </div>

        <Link
          to={`/admin/awards/${awardId}`}
          className="acf-back-link"
        >
          <ArrowLeft size={17} />
          Back to Event
        </Link>
      </div>

      {/* EVENT CONTEXT */}

      <div className="acf-event-context">
        <div className="acf-event-context-icon">
          <Award size={21} />
        </div>

        <div>
          <span>AWARDS EVENT</span>
          <strong>{award.title}</strong>
          <small>{award.year} Awards</small>
        </div>

        <span className={`acf-event-status ${award.status}`}>
          {award.status}
        </span>
      </div>

      {/* ALERTS */}

      {error && (
        <div className="acf-alert error" role="alert">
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
        <div className="acf-alert success" role="status">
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

      {/* FORM */}

      <div className="acf-content">
        <form className="acf-form" onSubmit={handleSubmit}>
          <div className="acf-form-heading">
            <div>
              <span className="acf-section-eyebrow">
                CATEGORY INFORMATION
              </span>

              <h2>{isEditing ? "Update Category" : "New Category"}</h2>

              <p>
                Provide the information that will identify and organize
                this category within the Awards Event.
              </p>
            </div>

            <div className="acf-form-heading-icon">
              <Layers3 size={23} />
            </div>
          </div>

          <div className="acf-fields">
            {/* CATEGORY NAME */}

            <label className="acf-field full">
              <span>
                Category Name <b>*</b>
              </span>

              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="e.g. Outstanding Young Leader"
                maxLength={120}
                required
                disabled={saving}
              />

              <small>
                Use a clear name that describes the award category.
              </small>
            </label>

            {/* DESCRIPTION */}

            <label className="acf-field full">
              <span>Category Description</span>

              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Describe what this category recognizes..."
                rows={4}
                maxLength={1000}
                disabled={saving}
              />

              <small>
                Explain the purpose or achievement recognized by this
                category.
              </small>
            </label>

            {/* ICON */}

            <label className="acf-field">
              <span>Category Icon</span>

              <input
                type="text"
                name="icon"
                value={form.icon}
                onChange={handleChange}
                placeholder="e.g. trophy, star, crown"
                maxLength={80}
                disabled={saving}
              />

              <small>
                Optional. Enter an icon identifier supported by your
                category display.
              </small>
            </label>

            {/* DISPLAY ORDER */}

            <label className="acf-field">
              <span>Display Order</span>

              <input
                type="number"
                name="displayOrder"
                value={form.displayOrder}
                onChange={handleChange}
                min="0"
                step="1"
                disabled={saving}
              />

              <small>
                Lower numbers appear first.
              </small>
            </label>

            {/* STATUS — EDIT ONLY */}

            {isEditing && (
              <label className="acf-field full">
                <span>Category Status</span>

                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                  disabled={saving}
                >
                  <option value="draft">Draft</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>

                <small>
                  Only active categories are available for public voting
                  when the event is published.
                </small>
              </label>
            )}
          </div>

          {/* FORM FOOTER */}

          <div className="acf-form-footer">
            <div className="acf-required-note">
              <span>*</span> Required field
            </div>

            <div className="acf-form-actions">
              <button
                type="button"
                className="acf-button secondary"
                onClick={handleCancel}
                disabled={saving}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="acf-button primary"
                disabled={saving}
              >
                {saving ? (
                  <>
                    <RefreshCw size={17} className="acf-spinning" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save size={17} />
                    {isEditing ? "Save Changes" : "Create Category"}
                  </>
                )}
              </button>
            </div>
          </div>
        </form>

        {/* GUIDANCE */}

        <aside className="acf-guidance">
          <div className="acf-guidance-icon">
            <Award size={22} />
          </div>

          <h3>Category Setup</h3>

          <p>
            Categories organize the awards into individual recognition
            areas. Each category can have its own contestants and voting
            results.
          </p>

          <div className="acf-guidance-divider" />

          <div className="acf-guidance-item">
            <span className="acf-guidance-number">01</span>
            <div>
              <strong>Create the category</strong>
              <p>Give it a clear name and description.</p>
            </div>
          </div>

          <div className="acf-guidance-item">
            <span className="acf-guidance-number">02</span>
            <div>
              <strong>Add contestants</strong>
              <p>Secretariat members can manually add selected contestants.</p>
            </div>
          </div>

          <div className="acf-guidance-item">
            <span className="acf-guidance-number">03</span>
            <div>
              <strong>Activate the category</strong>
              <p>Activate it when it is ready to be included in the event.</p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default AwardCategoryForm;
