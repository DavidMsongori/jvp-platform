
import {
  FaSearch,
  FaSyncAlt,
} from "react-icons/fa";

import "./Members.css";

function MemberFilters({ filters, setFilters }) {
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFilters((prev) => ({
      ...prev,
      page: 1,
      [name]: value,
    }));
  };

  const clearFilters = () => {
    setFilters({
      search: "",
      county: "",
      accountActivated: "",
      membershipStatus: "",
      membershipType: "",
      source: "",
      page: 1,
      limit: 10,
    });
  };

  return (
    <div className="member-filters">

      {/* Search */}
      <div className="search-box">
        <FaSearch />
        <input
          type="text"
          name="search"
          value={filters.search || ""}
          onChange={handleChange}
          placeholder="Search member..."
        />
      </div>

      {/* County */}
      <select
        name="county"
        value={filters.county || ""}
        onChange={handleChange}
      >
        <option value="">All Counties</option>
        <option value="Mombasa">Mombasa</option>
        <option value="Kwale">Kwale</option>
        <option value="Kilifi">Kilifi</option>
        <option value="Tana River">Tana River</option>
        <option value="Lamu">Lamu</option>
        <option value="Taita Taveta">Taita Taveta</option>
      </select>

      {/* Account Activation */}
      <select
        name="accountActivated"
        value={filters.accountActivated ?? ""}
        onChange={handleChange}
      >
        <option value="">All Account Statuses</option>
        <option value="true">Activated</option>
        <option value="false">Not Activated</option>
      </select>

      {/* Membership Status */}
      <select
        name="membershipStatus"
        value={filters.membershipStatus || ""}
        onChange={handleChange}
      >
        <option value="">All Membership Statuses</option>
        <option value="active">Active</option>
        <option value="pending_payment">Pending Payment</option>
        <option value="expired">Expired</option>
        <option value="inactive">Inactive</option>
      </select>

      {/* Member Source */}
      <select
        name="source"
        value={filters.source || ""}
        onChange={handleChange}
      >
        <option value="">All Member Sources</option>
        <option value="new">New Members</option>
        <option value="imported">Imported Members</option>
      </select>

      {/* Membership Type */}
      <select
        name="membershipType"
        value={filters.membershipType || ""}
        onChange={handleChange}
      >
        <option value="">All Membership Types</option>
        <option value="ordinary">Ordinary</option>
        <option value="leadership">Leadership</option>
      </select>

      {/* Reset */}
      <button
        type="button"
        className="filter-btn"
        onClick={clearFilters}
      >
        <FaSyncAlt />
        <span>Reset</span>
      </button>

    </div>
  );
}

export default MemberFilters;
