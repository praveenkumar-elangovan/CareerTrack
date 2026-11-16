
import Application from "../models/Application.js";
import { createNotification } from "../services/notificationService.js";

// ADD APPLICATION
export const addApplication = async (req, res) => {
  try {
    const {
      company,
      role,
      location,
      date,
      status,
      interviewDate,
      interviewTime
    } = req.body;

    if (!company || !role) {
      return res.status(400).json({
        message: "Company and role are required"
      });
    }

    const application = await Application.create({
      userId: req.user._id,
      company,
      role,
      location,
      date,
      status,
      interviewDate,
      interviewTime
    });

    // Create notification
    await createNotification({
      userId: req.user._id,
      applicationId: application._id,
      title: "Application Added",
      message: `Your application for ${role} at ${company} was added successfully.`,
      type: "application"
    });

    res.status(201).json({
      message: "Application added successfully",
      application
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};


// GET MY APPLICATIONS
export const getMyApplications = async (req, res) => {
  try {
    const applications = await Application.find({
      userId: req.user._id
    }).sort({ createdAt: -1 });

    res.status(200).json({
      applications
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};


// UPDATE APPLICATION
export const updateApplication = async (req, res) => {
  try {
    const allowedFields = [
      "company",
      "role",
      "location",
      "date",
      "status",
      "interviewDate",
      "interviewTime"
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    // Get old application before updating
    const oldApplication = await Application.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!oldApplication) {
      return res.status(404).json({
        message: "Application not found"
      });
    }

    const oldStatus = oldApplication.status;

    const oldInterviewDate = oldApplication.interviewDate
      ? new Date(oldApplication.interviewDate).toISOString().slice(0, 10)
      : "";

    const oldInterviewTime = oldApplication.interviewTime || "";

    const application = await Application.findOneAndUpdate(
      {
        _id: req.params.id,
        userId: req.user._id
      },
      updates,
      {
        new: true,
        runValidators: true
      }
    );

    // STATUS CHANGE NOTIFICATION
    if (
      updates.status !== undefined &&
      oldStatus !== application.status
    ) {
      await createNotification({
        userId: req.user._id,
        applicationId: application._id,
        title: "Application Status Updated",
        message: `${application.company} - ${application.role}: ${oldStatus} → ${application.status}`,
        type: "status"
      });
    }

    // INTERVIEW SCHEDULE / RESCHEDULE NOTIFICATION
    const newInterviewDate = application.interviewDate
      ? new Date(application.interviewDate).toISOString().slice(0, 10)
      : "";

    const newInterviewTime = application.interviewTime || "";

    if (
      application.status === "Interview" &&
      newInterviewDate &&
      newInterviewTime &&
      (
        oldStatus !== "Interview" ||
        oldInterviewDate !== newInterviewDate ||
        oldInterviewTime !== newInterviewTime
      )
    ) {
      await createNotification({
        userId: req.user._id,
        applicationId: application._id,
        title: "Interview Scheduled",
        message: `Your interview at ${application.company} for ${application.role} is scheduled on ${newInterviewDate} at ${newInterviewTime}.`,
        type: "interview"
      });
    }

    res.status(200).json({
      message: "Application updated successfully",
      application
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};


// DELETE APPLICATION
export const deleteApplication = async (req, res) => {
  try {
    const application = await Application.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!application) {
      return res.status(404).json({
        message: "Application not found"
      });
    }

    res.status(200).json({
      message: "Application deleted successfully"
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};
