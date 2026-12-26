import mongoose, { Schema, Document, Model } from "mongoose";

export interface IAdminAccessLog extends Document {
  ip: string;
  rawIp: string;
  forwardedFor?: string;
  portal: "godmodelol" | "flickr-control";
  action: "LOGIN_SUCCESS" | "LOGIN_FAILED" | "LOGOUT";
  status: "SUCCESS" | "FAILED";
  userAgent: string;
  deviceSummary: string;
  reason?: string;
  createdAt: Date;
}

const AdminAccessLogSchema = new Schema<IAdminAccessLog>(
  {
    ip: { type: String, required: true, index: true },
    rawIp: { type: String, required: true },
    forwardedFor: { type: String },
    portal: {
      type: String,
      enum: ["godmodelol", "flickr-control"],
      required: true,
    },
    action: {
      type: String,
      enum: ["LOGIN_SUCCESS", "LOGIN_FAILED", "LOGOUT"],
      required: true,
    },
    status: {
      type: String,
      enum: ["SUCCESS", "FAILED"],
      required: true,
    },
    userAgent: { type: String, required: true },
    deviceSummary: { type: String, required: true },
    reason: { type: String },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const AdminAccessLog: Model<IAdminAccessLog> =
  mongoose.models.AdminAccessLog ||
  mongoose.model<IAdminAccessLog>("AdminAccessLog", AdminAccessLogSchema);
