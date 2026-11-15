
import {
  Search,
  Filter,
  RotateCcw,
  MapPin,
  Layers,
  BriefcaseBusiness,
  Activity,
  Building2,
} from "lucide-react";

import {
  LEADERSHIP_LEVELS,
  LEADERSHIP_CATEGORIES,
  LEADERSHIP_DEPARTMENTS,
  LEADERSHIP_SCOPE,
  COAST_COUNTIES,
} from "../../../../constants/leadership.constants";

import "./LeaderFilters.css";

/* ==========================================================
   HELPERS
========================================================== */

const formatLabel = (key) =>
  key
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

const createOptions = (constants) =>
  Object.entries(constants).map(([key, value]) => ({
    label: formatLabel(key),
    value,
  }));

/* ==========================================================
   FILTER OPTIONS — SHARED LEADERSHIP CONSTANTS
========================================================== */

const CATEGORIES = createOptions(LEADERSHIP_CATEGORIES);

const LEVELS = createOptions(LEADERSHIP_LEVELS);

const DEPARTMENTS = createOptions(LEADERSHIP_DEPARTMENTS);

const SCOPES = createOptions(LEADERSHIP_SCOPE);

/* ==========================================================
   COMPONENT
========================================================== */

export default function LeaderFilters({
  search = "",
  category = "all",
  level = "",
  department = "",
  scope = "",
  county = "",
  active = "all",

  onSearchChange = () => {},
  onCategoryChange = () => {},
  onLevelChange = () => {},
  onDepartmentChange = () => {},
  onScopeChange = () => {},
  onCountyChange = () => {},
  onStatusChange = () => {},
  onReset = () => {},
}) {
  return (
    <section
      className="leader-filters"
      aria-label="Leadership filters"
    >
      {/* =====================================================
          SEARCH
      ===================================================== */}

      <div className="leader-filter-search">
        <Search
          size={17}
          strokeWidth={2}
          aria-hidden="true"
        />

        <input
          type="search"
          placeholder="Search leaders by name, office, member or county..."
          value={search}
          onChange={(event) =>
            onSearchChange(event.target.value)
          }
          aria-label="Search leaders"
        />

        {search && (
          <button
            type="button"
            className="leader-filter-clear"
            onClick={() => onSearchChange("")}
            aria-label="Clear search"
          >
            ×
          </button>
        )}
      </div>

      {/* =====================================================
          FILTER CONTROLS
      ===================================================== */}

      <div className="leader-filter-controls">

        {/* CATEGORY */}

        <div className="leader-filter-group">
          <Layers size={15} aria-hidden="true" />

          <select
            value={category}
            onChange={(event) =>
              onCategoryChange(event.target.value)
            }
            aria-label="Filter by leadership category"
          >
            <option value="all">All Categories</option>

            {CATEGORIES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>

        {/* LEADERSHIP LEVEL */}

        <div className="leader-filter-group">
          <Building2 size={15} aria-hidden="true" />

          <select
            value={level}
            onChange={(event) =>
              onLevelChange(event.target.value)
            }
            aria-label="Filter by leadership level"
          >
            <option value="">All Leadership Levels</option>

            {LEVELS.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>

        {/* DEPARTMENT */}

        <div className="leader-filter-group">
          <BriefcaseBusiness size={15} aria-hidden="true" />

          <select
            value={department}
            onChange={(event) =>
              onDepartmentChange(event.target.value)
            }
            aria-label="Filter by department"
          >
            <option value="">All Departments</option>

            {DEPARTMENTS.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>

        {/* STRUCTURAL SCOPE */}

        <div className="leader-filter-group">
          <Filter size={15} aria-hidden="true" />

          <select
            value={scope}
            onChange={(event) =>
              onScopeChange(event.target.value)
            }
            aria-label="Filter by structural scope"
          >
            <option value="">All Structural Scopes</option>

            {SCOPES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>

        {/* COUNTY */}

        <div className="leader-filter-group">
          <MapPin size={15} aria-hidden="true" />

          <select
            value={county}
            onChange={(event) =>
              onCountyChange(event.target.value)
            }
            aria-label="Filter by county"
          >
            <option value="">All Counties</option>

            {COAST_COUNTIES.map((countyName) => (
              <option key={countyName} value={countyName}>
                {countyName}
              </option>
            ))}
          </select>
        </div>

        {/* STATUS */}

        <div className="leader-filter-group">
          <Activity size={15} aria-hidden="true" />

          <select
            value={active}
            onChange={(event) =>
              onStatusChange(event.target.value)
            }
            aria-label="Filter by leadership status"
          >
            <option value="all">All Status</option>
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </select>
        </div>

        {/* RESET */}

        <button
          type="button"
          className="leader-filter-reset"
          onClick={onReset}
          title="Reset all leadership filters"
        >
          <RotateCcw size={15} aria-hidden="true" />
          <span>Reset</span>
        </button>
      </div>
    </section>
  );
}
