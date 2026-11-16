
import mongoose from "mongoose";

const applicationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    company: {
      type: String,
      required: true,
      trim: true
    },

    role: {
      type: String,
      required: true,
      trim: true
    },

    location: {
      type: String,
      default: ""
    },

    date: {
      type: Date,
      default: Date.now
    },

    status: {
  type: String,
  enum: ["Applied", "Interview", "Offer", "Pending", "Rejected"],
  default: "Applied"
},

    interviewDate: {
      type: Date,
      default: null
    },

    interviewTime: {
      type: String,
      default: ""
    }
  },
  { timestamps: true }
);

const Application = mongoose.model(
  "Application",
  applicationSchema
);

export default Application;
