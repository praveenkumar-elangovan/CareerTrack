
import Notification from "../models/notification.js";

export const createNotification = async ({
  userId,
  applicationId = null,
  title,
  message,
  type = "general",
  dedupeKey
}) => {
  try {
    // Prevent duplicate scheduled reminders
    if (dedupeKey) {
      const existing = await Notification.findOne({ dedupeKey });

      if (existing) return existing;
    }

    return await Notification.create({
      userId,
      applicationId,
      title,
      message,
      type,
      dedupeKey
    });
  } catch (error) {
    // Duplicate key can happen if cron checks at the same time
    if (error.code === 11000) return null;

    throw error;
  }
};
