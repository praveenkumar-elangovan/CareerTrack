
import { useState, useEffect } from "react";
import {
  User,
  BriefcaseBusiness,
  Bell,
  Save,
  Settings as SettingsIcon
} from "lucide-react";

import "../styles/settings.css";

const defaultSettings = {
  name: "",
  email: "",
  role: "",
  location: "",
  emailNotifications: true,
  interviewReminders: true
};

function Settings() {
  const [settings, setSettings] = useState(defaultSettings);
  const [saved, setSaved] = useState(false);

  // Load settings from LocalStorage
  useEffect(() => {
    try {
      const savedSettings = JSON.parse(
        localStorage.getItem("careerTrackSettings") || "null"
      );

      if (savedSettings) {
        setSettings({
          ...defaultSettings,
          ...savedSettings
        });
      }
    } catch (error) {
      console.error("Failed to load settings:", error);
    }
  }, []);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value, checked, type } = e.target;

    setSettings((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));

    setSaved(false);
  };

  // Save settings
  
const handleSave = (e) => {
  e.preventDefault();

  try {
    // Save entered settings to LocalStorage
    localStorage.setItem(
      "careerTrackSettings",
      JSON.stringify(settings)
    );

    // Clear input boxes after saving
    setSettings({ ...defaultSettings });

    setSaved(true);

    alert("Settings saved successfully!");
  } catch (error) {
    console.error("Failed to save settings:", error);
    alert("Unable to save settings.");
  }
};


  return (
    <div className="settings-page">

      {/* Header */}
      <div className="settings-header">
        <div>
          <h1>Settings</h1>
          <p>Manage your profile and application preferences.</p>
        </div>

        <div className="settings-header-icon">
          <SettingsIcon size={25} />
        </div>
      </div>

      <form onSubmit={handleSave}>

        {/* Profile Settings */}
        <div className="settings-card">

          <div className="settings-card-header">
            <div className="settings-icon purple">
              <User size={22} />
            </div>

            <div>
              <h2>Profile Information</h2>
              <p>Update your personal details.</p>
            </div>
          </div>

          <div className="settings-form-grid">

            <div className="settings-form-group">
              <label>Full Name</label>
              <input
                type="text"
                name="name"
                placeholder="Enter your name"
                value={settings.name}
                onChange={handleChange}
              />
            </div>

            <div className="settings-form-group">
              <label>Email Address</label>
              <input
                type="email"
                name="email"
                placeholder="Enter your email"
                value={settings.email}
                onChange={handleChange}
              />
            </div>

          </div>
        </div>

        {/* Job Preferences */}
        <div className="settings-card">

          <div className="settings-card-header">
            <div className="settings-icon blue">
              <BriefcaseBusiness size={22} />
            </div>

            <div>
              <h2>Job Preferences</h2>
              <p>Set your preferred job role and location.</p>
            </div>
          </div>

          <div className="settings-form-grid">

            <div className="settings-form-group">
              <label>Preferred Job Role</label>
              <input
                type="text"
                name="role"
                placeholder="e.g. MERN Stack Developer"
                value={settings.role}
                onChange={handleChange}
              />
            </div>

            <div className="settings-form-group">
              <label>Preferred Location</label>
              <input
                type="text"
                name="location"
                placeholder="e.g. Chennai"
                value={settings.location}
                onChange={handleChange}
              />
            </div>

          </div>
        </div>

        {/* Notification Settings */}
        <div className="settings-card">

          <div className="settings-card-header">
            <div className="settings-icon orange">
              <Bell size={22} />
            </div>

            <div>
              <h2>Notifications</h2>
              <p>Manage your notification preferences.</p>
            </div>
          </div>

          <div className="settings-toggle-list">

            <div className="settings-toggle-item">
              <div>
                <h3>Email Notifications</h3>
                <p>Enable email notification preferences.</p>
              </div>

              <label className="settings-switch">
                <input
                  type="checkbox"
                  name="emailNotifications"
                  checked={settings.emailNotifications}
                  onChange={handleChange}
                />
                <span className="settings-slider"></span>
              </label>
            </div>

            <div className="settings-toggle-item">
              <div>
                <h3>Interview Reminders</h3>
                <p>Enable interview reminder preferences.</p>
              </div>

              <label className="settings-switch">
                <input
                  type="checkbox"
                  name="interviewReminders"
                  checked={settings.interviewReminders}
                  onChange={handleChange}
                />
                <span className="settings-slider"></span>
              </label>
            </div>

          </div>
        </div>

        {/* Save Button */}
        <div className="settings-save-section">

          {saved && (
            <p className="settings-success">
              Settings saved successfully!
            </p>
          )}

          <button type="submit" className="settings-save-btn">
            <Save size={18} />
            Save Changes
          </button>

        </div>

      </form>
    </div>
  );
}

export default Settings;
