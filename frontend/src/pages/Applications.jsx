
import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";

import {
  addApplication,
  updateApplication,
  deleteApplication
} from "../redux/applicationSlice";

import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  BriefcaseBusiness,
  MapPin,
  Calendar,
  Building2,
  Star
} from "lucide-react";

import "../styles/applications.css";

// Get local date in YYYY-MM-DD format
const getTodayDate = () => {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const initialForm = {
  company: "",
  role: "",
  location: "",
  date: getTodayDate(),
  status: "Applied"
};

function Applications() {
  const dispatch = useDispatch();

  // Get applications from Redux
  const applications = useSelector(
    (state) => state.applications.applications
  );

  const loading = useSelector(
    (state) => state.applications.loading
  );

  // Load preferences from LocalStorage
  const [preferences, setPreferences] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("careerTrackSettings") || "{}"
      );
    } catch (error) {
      console.error("Failed to load preferences:", error);
      return {};
    }
  });

  // Preferred Job Role
  const preferredRole = (preferences.role || "")
    .trim()
    .toLowerCase();

  // Preferred Location
  const preferredLocation = (preferences.location || "")
    .trim()
    .toLowerCase();

  const [form, setForm] = useState(initialForm);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  // Check Preferred Job Match
  const getMatchScore = (app) => {
    let score = 0;

    const role = (app.role || "").trim().toLowerCase();
    const location = (app.location || "").trim().toLowerCase();

    if (preferredRole && role.includes(preferredRole)) {
      score++;
    }

    if (
      preferredLocation &&
      location.includes(preferredLocation)
    ) {
      score++;
    }

    return score;
  };

  // Check whether application matches all preferences
  const isPreferredMatch = (app) => {
    const hasPreferences = Boolean(
      preferredRole || preferredLocation
    );

    const roleMatches =
      !preferredRole ||
      (app.role || "").toLowerCase().includes(preferredRole);

    const locationMatches =
      !preferredLocation ||
      (app.location || "").toLowerCase().includes(preferredLocation);

    return (
      hasPreferences &&
      roleMatches &&
      locationMatches
    );
  };

  // Remove Preferred Job Role and Location
  const handleRemovePreferences = () => {
    const confirmRemove = window.confirm(
      "Are you sure you want to remove your job preferences?"
    );

    if (!confirmRemove) return;

    const updatedPreferences = {
      ...preferences,
      role: "",
      location: ""
    };

    try {
      localStorage.setItem(
        "careerTrackSettings",
        JSON.stringify(updatedPreferences)
      );

      setPreferences(updatedPreferences);

      alert("Job preferences removed successfully!");
    } catch (error) {
      console.error("Failed to remove preferences:", error);
      alert("Unable to remove preferences.");
    }
  };

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  // Open Add Form
  const handleAdd = () => {
    setForm({
      ...initialForm,
      date: getTodayDate()
    });

    setEditingId(null);
    setShowForm(true);
  };

  // Submit Application
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.company.trim() || !form.role.trim()) {
      alert("Please enter company name and job role");
      return;
    }

    try {
      if (editingId !== null) {
        const existingApplication = applications.find(
          (app) => app.id === editingId
        );

        if (!existingApplication) {
          alert("Application not found");
          return;
        }

        await dispatch(
          updateApplication({
            ...existingApplication,
            ...form,
            id: editingId
          })
        ).unwrap();

        alert("Application updated successfully!");

      } else {
        await dispatch(
          addApplication(form)
        ).unwrap();

        alert("Application saved successfully!");
      }

      setForm({
        ...initialForm,
        date: getTodayDate()
      });

      setEditingId(null);
      setShowForm(false);

    } catch (error) {
      console.error("Application error:", error);
      alert(error || "Unable to save application");
    }
  };

  // Edit Application
  const handleEdit = (app) => {
    setForm({
      company: app.company || "",
      role: app.role || "",
      location: app.location || "",

      // Convert MongoDB date into YYYY-MM-DD
      date: app.date
        ? String(app.date).slice(0, 10)
        : getTodayDate(),

      status: app.status || "Applied"
    });

    setEditingId(app.id);
    setShowForm(true);
  };

  // Delete Application
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this application?"
    );

    if (!confirmDelete) return;

    try {
      await dispatch(
        deleteApplication(id)
      ).unwrap();

      alert("Application deleted successfully!");

    } catch (error) {
      console.error("Delete error:", error);
      alert(error || "Unable to delete application");
    }
  };

  // Search and Filter
  const filteredApplications = applications.filter((app) => {
    const matchesSearch =
      (app.company || "")
        .toLowerCase()
        .includes(search.toLowerCase()) ||
      (app.role || "")
        .toLowerCase()
        .includes(search.toLowerCase()) ||
      (app.location || "")
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesFilter =
      filter === "All" || app.status === filter;

    return matchesSearch && matchesFilter;
  });

  // Sort Preferred Applications First
  const sortedApplications = [...filteredApplications].sort(
    (a, b) => getMatchScore(b) - getMatchScore(a)
  );

  // Format MongoDB Date
  const formatDate = (date) => {
    if (!date) return "-";

    const dateString = String(date);

    // Date-only format: YYYY-MM-DD
    const parsedDate = /^\d{4}-\d{2}-\d{2}$/.test(dateString)
      ? new Date(`${dateString}T00:00:00`)
      : new Date(dateString);

    if (isNaN(parsedDate.getTime())) {
      return "-";
    }

    return parsedDate.toLocaleDateString("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric"
    });
  };

  return (
    <div className="applications-page">

      {/* Header */}
      <div className="applications-header">
        <div>
          <h1>My Applications</h1>
          <p>Manage and track all your job applications.</p>
        </div>

        <button
          className="application-add-btn"
          onClick={handleAdd}
        >
          <Plus size={19} />
          Add Application
        </button>
      </div>

      {/* Statistics */}
      <div className="application-stats">

        <div className="application-stat-card">
          <div className="application-stat-icon purple">
            <BriefcaseBusiness size={22} />
          </div>
          <p>Total Applications</p>
          <h2>{applications.length}</h2>
        </div>

        <div className="application-stat-card">
          <div className="application-stat-icon blue">
            <Calendar size={22} />
          </div>
          <p>Interviews</p>
          <h2>
            {applications.filter(
              (app) => app.status === "Interview"
            ).length}
          </h2>
        </div>

        <div className="application-stat-card">
          <div className="application-stat-icon green">
            <BriefcaseBusiness size={22} />
          </div>
          <p>Offers</p>
          <h2>
            {applications.filter(
              (app) => app.status === "Offer"
            ).length}
          </h2>
        </div>

        <div className="application-stat-card">
          <div className="application-stat-icon red">
            <X size={22} />
          </div>
          <p>Rejected</p>
          <h2>
            {applications.filter(
              (app) => app.status === "Rejected"
            ).length}
          </h2>
        </div>

      </div>

      {/* Applications Container */}
      <div className="applications-container">

        {/* Search and Filter */}
        <div className="applications-toolbar">

          <div className="applications-search">
            <Search size={19} />

            <input
              type="text"
              placeholder="Search company, role or location..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="application-filter"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="All">All Status</option>
            <option value="Applied">Applied</option>
            <option value="Interview">Interview</option>
            <option value="Offer">Offer</option>
            <option value="Rejected">Rejected</option>
            <option value="Pending">Pending</option>
          </select>

        </div>

        {/* Preferred Job Information */}
        {(preferredRole || preferredLocation) && (
          <div className="preferred-info">

            <div className="preferred-info-details">
              <Star size={17} />

              <span>
                Preferred:
                {preferredRole && ` ${preferences.role}`}
                {preferredRole && preferredLocation && " |"}
                {preferredLocation && ` ${preferences.location}`}
              </span>
            </div>

            <button
              type="button"
              className="remove-preferences-btn"
              onClick={handleRemovePreferences}
            >
              <Trash2 size={15} />
              Remove Preferences
            </button>

          </div>
        )}

        {/* Applications Table */}
        <div className="applications-table-wrapper">

          <table className="applications-table">

            <thead>
              <tr>
                <th>COMPANY</th>
                <th>POSITION</th>
                <th>LOCATION</th>
                <th>APPLIED DATE</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>

              {loading && applications.length === 0 ? (

                <tr>
                  <td colSpan="6">
                    <div className="applications-empty">
                      <p>Loading applications...</p>
                    </div>
                  </td>
                </tr>

              ) : sortedApplications.length > 0 ? (

                sortedApplications.map((app) => (

                  <tr key={app.id}>

                    {/* Company */}
                    <td>
                      <div className="application-company">

                        <div className="application-company-logo">
                          {(app.company || "?").charAt(0).toUpperCase()}
                        </div>

                        <strong>{app.company}</strong>

                      </div>
                    </td>

                    {/* Position and Preferred Match */}
                    <td>
                      <div className="application-role-wrapper">

                        <span className="application-role">
                          {app.role}
                        </span>

                        {isPreferredMatch(app) && (
                          <span className="preferred-match-badge">
                            <Star size={12} />
                            Preferred Match
                          </span>
                        )}

                      </div>
                    </td>

                    {/* Location */}
                    <td>
                      <div className="application-location">
                        <MapPin size={15} />
                        {app.location || "-"}
                      </div>
                    </td>

                    {/* Applied Date */}
                    <td>{formatDate(app.date)}</td>

                    {/* Status */}
                    <td>
                      <span
                        className={`application-status ${(app.status || "").toLowerCase()}`}
                      >
                        {app.status}
                      </span>
                    </td>

                    {/* Actions */}
                    <td>
                      <div className="application-actions">

                        <button
                          className="edit-application-btn"
                          onClick={() => handleEdit(app)}
                          title="Edit"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          className="delete-application-btn"
                          onClick={() => handleDelete(app.id)}
                          title="Delete"
                        >
                          <Trash2 size={16} />
                        </button>

                      </div>
                    </td>

                  </tr>

                ))

              ) : (

                <tr>
                  <td colSpan="6">

                    <div className="applications-empty">

                      <Building2 size={42} />

                      <h3>No Applications Found</h3>

                      <p>
                        Add your first job application to get started.
                      </p>

                      <button onClick={handleAdd}>
                        <Plus size={17} />
                        Add Application
                      </button>

                    </div>

                  </td>
                </tr>

              )}

            </tbody>

          </table>

        </div>

      </div>

      {/* Add / Edit Modal */}
      {showForm && (

        <div className="application-modal-overlay">

          <div className="application-modal">

            <div className="application-modal-header">

              <div>
                <h2>
                  {editingId !== null
                    ? "Edit Application"
                    : "Add New Application"}
                </h2>

                <p>
                  Enter your job application details below.
                </p>
              </div>

              <button
                className="application-close-btn"
                onClick={() => {
                  setShowForm(false);
                  setEditingId(null);
                  setForm({
                    ...initialForm,
                    date: getTodayDate()
                  });
                }}
              >
                <X size={22} />
              </button>

            </div>

            <form onSubmit={handleSubmit}>

              <div className="application-form-group">
                <label>Company Name *</label>

                <input
                  type="text"
                  name="company"
                  placeholder="e.g. Infosys"
                  value={form.company}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="application-form-group">
                <label>Job Position *</label>

                <input
                  type="text"
                  name="role"
                  placeholder="e.g. MERN Stack Developer"
                  value={form.role}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="application-form-group">
                <label>Location</label>

                <input
                  type="text"
                  name="location"
                  placeholder="e.g. Chennai"
                  value={form.location}
                  onChange={handleChange}
                />
              </div>

              <div className="application-form-row">

                <div className="application-form-group">
                  <label>Applied Date</label>

                  <input
                    type="date"
                    name="date"
                    value={form.date}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="application-form-group">
                  <label>Application Status</label>

                  <select
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                  >
                    <option value="Applied">Applied</option>
                    <option value="Interview">Interview</option>
                    <option value="Offer">Offer</option>
                    <option value="Rejected">Rejected</option>
                    <option value="Pending">Pending</option>
                  </select>
                </div>

              </div>

              <div className="application-form-buttons">

                <button
                  type="button"
                  className="application-cancel-btn"
                  onClick={() => {
                    setShowForm(false);
                    setEditingId(null);
                    setForm({
                      ...initialForm,
                      date: getTodayDate()
                    });
                  }}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="application-submit-btn"
                  disabled={loading}
                >
                  {loading
                    ? "Please wait..."
                    : editingId !== null
                      ? "Update Application"
                      : "Save Application"}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </div>
  );
}

export default Applications;
