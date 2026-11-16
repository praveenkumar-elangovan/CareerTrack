
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";

import {
  BriefcaseBusiness,
  CalendarCheck,
  Trophy,
  XCircle,
  ArrowUpRight,
  MoreHorizontal
} from "lucide-react";

import "../styles/dashboard.css";

function Dashboard() {

  const navigate = useNavigate();

  // Get applications from Redux Store
  const applications = useSelector(
    (state) => state.applications.applications
  );

  // Dynamic Statistics
  const stats = [
    {
      title: "Total Applications",
      value: applications.length,
      icon: BriefcaseBusiness,
      color: "purple"
    },
    {
      title: "Interviews",
      value: applications.filter(
        (app) => app.status === "Interview"
      ).length,
      icon: CalendarCheck,
      color: "blue"
    },
    {
      title: "Offers Received",
      value: applications.filter(
        (app) => app.status === "Offer"
      ).length,
      icon: Trophy,
      color: "green"
    },
    {
      title: "Rejected",
      value: applications.filter(
        (app) => app.status === "Rejected"
      ).length,
      icon: XCircle,
      color: "red"
    }
  ];

  // Latest 5 applications
  const recentApplications = [...applications]
    .sort((a, b) => b.id - a.id)
    .slice(0, 5);

  // Format Date
  const formatDate = (date) => {

    if (!date) return "-";

    return new Date(`${date}T00:00:00`).toLocaleDateString(
      "en-US",
      {
        month: "short",
        day: "2-digit",
        year: "numeric"
      }
    );
  };

  const handleAddApplication = () => {
    navigate("/applications");
  };

  const handleViewAll = () => {
    navigate("/applications");
  };

  return (
    <div className="dashboard">

      {/* Welcome Section */}

      <section className="welcome-section">

        <div>
          <h1>Your Career Dashboard</h1>

          <p>
            Track your job search journey and stay ahead
            of your career goals.
          </p>
        </div>

        <button
          className="add-job-btn"
          onClick={handleAddApplication}
        >
          + Add Application
        </button>

      </section>

      {/* Statistics */}

      <section className="stats-grid">

        {stats.map((stat, index) => {

          const Icon = stat.icon;

          return (
            <div className="stat-card" key={index}>

              <div className="stat-top">

                <div className={`stat-icon ${stat.color}`}>
                  <Icon size={22} />
                </div>

                <MoreHorizontal
                  size={21}
                  className="more-icon"
                />

              </div>

              <p className="stat-title">
                {stat.title}
              </p>

              <div className="stat-bottom">

                <h2>
                  {String(stat.value).padStart(2, "0")}
                </h2>

                <span className="stat-change">
                  <ArrowUpRight size={14} />
                  Current
                </span>

              </div>

            </div>
          );
        })}

      </section>

      {/* Recent Applications */}

      <section className="applications-section">

        <div className="section-header">

          <div>
            <h2>Recent Applications</h2>

            <p>
              Track your latest job applications
            </p>
          </div>

          <button
            className="view-all-btn"
            onClick={handleViewAll}
          >
            View All
          </button>

        </div>

        <div className="table-container">

          <table>

            <thead>
              <tr>
                <th>COMPANY</th>
                <th>POSITION</th>
                <th>LOCATION</th>
                <th>APPLIED DATE</th>
                <th>STATUS</th>
              </tr>
            </thead>

            <tbody>

              {recentApplications.length > 0 ? (

                recentApplications.map((app) => (

                  <tr key={app.id}>

                    <td>
                      <div className="company-info">

                        <div className="company-logo">
                          {app.company.charAt(0).toUpperCase()}
                        </div>

                        <strong>{app.company}</strong>

                      </div>
                    </td>

                    <td>{app.role}</td>

                    <td>{app.location || "-"}</td>

                    <td>{formatDate(app.date)}</td>

                    <td>
                      <span
                        className={`status-badge ${(app.status || "").toLowerCase()}`}
                      >
                        {app.status}
                      </span>
                    </td>

                  </tr>

                ))

              ) : (

                <tr>
                  <td colSpan="5">

                    <div className="dashboard-empty">

                      <BriefcaseBusiness size={42} />

                      <h3>No Applications Yet</h3>

                      <p>
                        Add your first job application to get started.
                      </p>

                      <button onClick={handleAddApplication}>
                        + Add Application
                      </button>

                    </div>

                  </td>
                </tr>

              )}

            </tbody>

          </table>

        </div>

      </section>

    </div>
  );
}

export default Dashboard;
