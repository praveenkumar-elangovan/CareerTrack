
import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";

import {
  Search,
  Bell,
  ChevronDown,
  BriefcaseBusiness,
  MapPin,
  Calendar,
  Mail,
  X,
  CalendarCheck,
  Trophy,
  XCircle,
  Send,
  Check,
  CheckCheck,
  Trash2
} from "lucide-react";

import {
  fetchNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  deleteNotification
} from "../redux/notificationSlice";

import "../styles/navbar.css";

function Navbar() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const applications = useSelector(
    (state) => state.applications.applications || []
  );

  const user = useSelector(
    (state) => state.auth.user
  );

  const token = useSelector(
    (state) => state.auth.token
  );

  const notifications = useSelector(
    (state) => state.notifications.notifications
  );

  const unreadCount = useSelector(
    (state) => state.notifications.unreadCount
  );

  const [search, setSearch] = useState("");
  const [showResults, setShowResults] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  // Fetch notifications and refresh every 60 seconds
  useEffect(() => {
    if (!token) return;

    dispatch(fetchNotifications());

    const interval = setInterval(() => {
      dispatch(fetchNotifications());
    }, 60000);

    return () => clearInterval(interval);
  }, [dispatch, token]);

  // Application Statistics
  const totalApplications = applications.length;

  const totalInterviews = applications.filter(
    (app) => app.status === "Interview"
  ).length;

  const totalOffers = applications.filter(
    (app) =>
      app.status === "Offer" || app.status === "Selected"
  ).length;

  const totalRejected = applications.filter(
    (app) => app.status === "Rejected"
  ).length;

  const totalApplied = applications.filter(
    (app) => app.status === "Applied"
  ).length;

  // Search applications
  const filteredApplications = applications.filter((app) => {
    const searchText = search.trim().toLowerCase();

    if (!searchText) return false;

    return (
      (app.company || "").toLowerCase().includes(searchText) ||
      (app.role || "").toLowerCase().includes(searchText) ||
      (app.location || "").toLowerCase().includes(searchText)
    );
  });

  // Format date
  const formatDate = (date) => {
    if (!date) return "-";

    const parsedDate = new Date(date);

    if (isNaN(parsedDate.getTime())) return "-";

    return parsedDate.toLocaleDateString("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric"
    });
  };

  // Format notification time
  const formatNotificationTime = (date) => {
    if (!date) return "";

    const parsedDate = new Date(date);

    if (isNaN(parsedDate.getTime())) return "";

    return parsedDate.toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short"
    });
  };

  // Open application page
  const handleResultClick = () => {
    setShowResults(false);
    setSearch("");
    navigate("/applications");
  };

  // Mark one notification as read
  const handleMarkRead = (notification) => {
    if (!notification.isRead) {
      dispatch(markNotificationRead(notification._id));
    }
  };

  // Open notification
  const handleNotificationClick = (notification) => {
    handleMarkRead(notification);
    setShowNotifications(false);

    if (notification.applicationId) {
      navigate("/applications");
    }
  };

  // Notification icon
  const getNotificationIcon = (type) => {
    switch (type) {
      case "application":
        return <BriefcaseBusiness size={18} />;

      case "status":
        return <Check size={18} />;

      case "interview":
        return <CalendarCheck size={18} />;

      case "reminder":
        return <Bell size={18} />;

      default:
        return <Mail size={18} />;
    }
  };

  return (
    <header className="navbar">

      <div className="navbar-title">
        <h2>Dashboard</h2>
        <p>Welcome back! Here's your career overview.</p>
      </div>

      <div className="navbar-actions">

        {/* Search */}
        <div className="navbar-search-wrapper">

          <div className="navbar-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search company, role, location..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setShowResults(true);
              }}
              onFocus={() => setShowResults(true)}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  setShowResults(false);
                }
              }}
            />

            {search && (
              <button
                type="button"
                className="navbar-search-clear"
                onClick={() => {
                  setSearch("");
                  setShowResults(false);
                }}
              >
                ×
              </button>
            )}
          </div>

          {showResults && search.trim() && (
            <div className="navbar-search-results">

              {filteredApplications.length > 0 ? (
                <>
                  <div className="search-results-heading">
                    {filteredApplications.length} Applications Found
                  </div>

                  {filteredApplications.map((app) => (
                    <button
                      type="button"
                      className="search-result-item"
                      key={app._id || app.id}
                      onClick={handleResultClick}
                    >
                      <div className="search-result-logo">
                        {(app.company || "?").charAt(0).toUpperCase()}
                      </div>

                      <div className="search-result-details">
                        <strong>{app.company}</strong>

                        <span>
                          <BriefcaseBusiness size={13} />
                          {app.role}
                        </span>

                        <span>
                          <MapPin size={13} />
                          {app.location || "Location not specified"}
                        </span>

                        <span>
                          <Calendar size={13} />
                          Applied: {formatDate(app.date)}
                        </span>

                        <span className="search-result-status">
                          {app.status}
                        </span>
                      </div>
                    </button>
                  ))}
                </>
              ) : (
                <div className="search-no-results">
                  <Search size={25} />
                  <strong>No Applications Found</strong>
                  <p>Try another company, role or location.</p>
                </div>
              )}

            </div>
          )}

        </div>

        {/* Notifications */}
        <div className="notification-wrapper">

          <button
            type="button"
            className="notification-btn"
            aria-label="Notifications"
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowProfile(false);
            }}
          >
            <Bell size={20} />

            {unreadCount > 0 && (
              <span className="notification-count">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="notification-dropdown">

              <div className="notification-header">
                <div>
                  <h3>Notifications</h3>
                  <span>{unreadCount} unread messages</span>
                </div>

                <button
                  type="button"
                  className="notification-close"
                  onClick={() => setShowNotifications(false)}
                >
                  <X size={18} />
                </button>
              </div>

              {notifications.length > 0 && unreadCount > 0 && (
                <button
                  type="button"
                  className="mark-all-read"
                  onClick={() => dispatch(markAllNotificationsRead())}
                >
                  <CheckCheck size={15} />
                  Mark all as read
                </button>
              )}

              <div className="notification-list">

                {notifications.length > 0 ? (
                  notifications.map((notification) => (
                    <div
                      key={notification._id}
                      className={`notification-item ${
                        !notification.isRead ? "unread" : ""
                      }`}
                    >

                      <button
                        type="button"
                        className={`notification-icon ${notification.type}`}
                        onClick={() =>
                          handleNotificationClick(notification)
                        }
                      >
                        {getNotificationIcon(notification.type)}
                      </button>

                      <button
                        type="button"
                        className="notification-content"
                        onClick={() =>
                          handleNotificationClick(notification)
                        }
                      >
                        <strong>{notification.title}</strong>

                        <p>{notification.message}</p>

                        <span>
                          {formatNotificationTime(notification.createdAt)}
                        </span>
                      </button>

                      <div className="notification-item-actions">

                        {!notification.isRead && (
                          <button
                            type="button"
                            title="Mark as read"
                            onClick={() => handleMarkRead(notification)}
                          >
                            <Check size={15} />
                          </button>
                        )}

                        <button
                          type="button"
                          title="Delete notification"
                          onClick={() =>
                            dispatch(deleteNotification(notification._id))
                          }
                        >
                          <Trash2 size={15} />
                        </button>

                      </div>

                    </div>
                  ))
                ) : (
                  <div className="notification-empty">
                    <Bell size={30} />
                    <strong>No Notifications</strong>
                    <p>Your notifications will appear here.</p>
                  </div>
                )}

              </div>

            </div>
          )}

        </div>

        {/* User Profile */}
        <div className="navbar-profile-wrapper">

          <button
            type="button"
            className="profile"
            onClick={() => {
              setShowProfile(!showProfile);
              setShowNotifications(false);
            }}
          >
            <div className="profile-avatar">
              {(user?.name || "U").charAt(0).toUpperCase()}
            </div>

            <div className="profile-info">
              <h4>{user?.name || "User"}</h4>
              <span>Job Seeker</span>
            </div>

            <ChevronDown
              size={17}
              className={showProfile ? "profile-chevron active" : "profile-chevron"}
            />
          </button>

          {/* Profile Dropdown */}
          {showProfile && (
            <div className="profile-dropdown">

              <div className="profile-dropdown-header">

                <button
                  type="button"
                  className="profile-close-btn"
                  onClick={() => setShowProfile(false)}
                >
                  <X size={17} />
                </button>

                <div className="profile-large-avatar">
                  {(user?.name || "U").charAt(0).toUpperCase()}
                </div>

                <h3>{user?.name || "User"}</h3>

                <p>
                  <Mail size={14} />
                  {user?.email || "Email not available"}
                </p>

                <span className="profile-role-badge">
                  Job Seeker
                </span>

              </div>

              <div className="profile-stats-section">

                <h4>My Career Overview</h4>

                <div className="profile-stats-grid">

                  <div className="profile-stat-item purple">
                    <BriefcaseBusiness size={20} />
                    <h3>{totalApplications}</h3>
                    <span>Total Applications</span>
                  </div>

                  <div className="profile-stat-item blue">
                    <CalendarCheck size={20} />
                    <h3>{totalInterviews}</h3>
                    <span>Interviews</span>
                  </div>

                  <div className="profile-stat-item green">
                    <Trophy size={20} />
                    <h3>{totalOffers}</h3>
                    <span>Offers</span>
                  </div>

                  <div className="profile-stat-item red">
                    <XCircle size={20} />
                    <h3>{totalRejected}</h3>
                    <span>Rejected</span>
                  </div>

                  <div className="profile-stat-item orange">
                    <Send size={20} />
                    <h3>{totalApplied}</h3>
                    <span>Applied</span>
                  </div>

                </div>

              </div>

              <button
                type="button"
                className="profile-view-applications"
                onClick={() => {
                  setShowProfile(false);
                  navigate("/applications");
                }}
              >
                View My Applications
                <BriefcaseBusiness size={16} />
              </button>

            </div>
          )}

        </div>

      </div>

    </header>
  );
}

export default Navbar;
