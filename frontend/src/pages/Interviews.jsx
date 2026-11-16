
import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import {
  CalendarCheck,
  BriefcaseBusiness,
  Pencil,
  Save
} from "lucide-react";

import { updateApplication } from "../redux/applicationSlice";
import "../styles/applications.css";

function Interviews() {
  const dispatch = useDispatch();

  const applications = useSelector(
    (state) => state.applications.applications
  );

  const interviewApplications = applications.filter(
    (app) => app.status === "Interview"
  );

  const [editingId, setEditingId] = useState(null);
  const [interviewDate, setInterviewDate] = useState("");
  const [interviewTime, setInterviewTime] = useState("");

  // Convert MongoDB date into YYYY-MM-DD for date input
  const getInputDate = (date) => {
    if (!date) return "";

    const parsedDate = new Date(date);

    if (isNaN(parsedDate.getTime())) {
      return "";
    }

    const year = parsedDate.getFullYear();
    const month = String(parsedDate.getMonth() + 1).padStart(2, "0");
    const day = String(parsedDate.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  // Format date for table display
  const formatDate = (date) => {
    if (!date) return "Not scheduled";

    const parsedDate = new Date(date);

    if (isNaN(parsedDate.getTime())) {
      return "Not scheduled";
    }

    return parsedDate.toLocaleDateString("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric"
    });
  };

  // Edit interview schedule
  const handleEdit = (app) => {
    setEditingId(app.id);

    setInterviewDate(getInputDate(app.interviewDate));
    setInterviewTime(app.interviewTime || "");
  };

  // Save interview schedule
  const handleSave = (app) => {
    if (!interviewDate || !interviewTime) {
      alert("Please select interview date and time");
      return;
    }

    dispatch(
      updateApplication({
        ...app,
        interviewDate,
        interviewTime
      })
    );

    setEditingId(null);
    setInterviewDate("");
    setInterviewTime("");

    alert("Interview schedule saved successfully!");
  };

  return (
    <div className="applications-page">

      {/* Header */}
      <div className="applications-header">
        <div>
          <h1>My Interviews</h1>
          <p>Manage your interview schedules and timings.</p>
        </div>
      </div>

      {/* Statistics */}
      <div className="application-stats">
        <div className="application-stat-card">
          <div className="application-stat-icon blue">
            <CalendarCheck size={24} />
          </div>

          <div>
            <h3>{interviewApplications.length}</h3>
            <p>Total Interviews</p>
          </div>
        </div>
      </div>

      {/* Interviews Table */}
      <div className="applications-container">

        {interviewApplications.length > 0 ? (
          <div className="applications-table-wrapper">

            <table className="applications-table">

              <thead>
                <tr>
                  <th>COMPANY</th>
                  <th>POSITION</th>
                  <th>LOCATION</th>
                  <th>INTERVIEW DATE</th>
                  <th>INTERVIEW TIME</th>
                  <th>ACTION</th>
                </tr>
              </thead>

              <tbody>
                {interviewApplications.map((app) => (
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

                    {/* Position */}
                    <td>{app.role}</td>

                    {/* Location */}
                    <td>{app.location || "-"}</td>

                    {/* Interview Date */}
                    <td>
                      {editingId === app.id ? (
                        <input
                          type="date"
                          value={interviewDate}
                          onChange={(e) =>
                            setInterviewDate(e.target.value)
                          }
                        />
                      ) : (
                        formatDate(app.interviewDate)
                      )}
                    </td>

                    {/* Interview Time */}
                    <td>
                      {editingId === app.id ? (
                        <input
                          type="time"
                          value={interviewTime}
                          onChange={(e) =>
                            setInterviewTime(e.target.value)
                          }
                        />
                      ) : (
                        app.interviewTime || "Not scheduled"
                      )}
                    </td>

                    {/* Action */}
                    <td>
                      {editingId === app.id ? (
                        <button
                          className="application-submit-btn"
                          onClick={() => handleSave(app)}
                        >
                          <Save size={15} />
                          Save
                        </button>
                      ) : (
                        <button
                          className="edit-application-btn"
                          onClick={() => handleEdit(app)}
                        >
                          <Pencil size={15} />
                          {app.interviewDate ? "Edit" : "Schedule"}
                        </button>
                      )}
                    </td>

                  </tr>
                ))}
              </tbody>

            </table>
          </div>
        ) : (
          <div className="applications-empty">
            <BriefcaseBusiness size={42} />

            <h3>No Interviews Yet</h3>

            <p>
              Applications with Interview status will appear here.
            </p>
          </div>
        )}

      </div>
    </div>
  );
}

export default Interviews;
