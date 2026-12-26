import mongoose, { Schema, Document, Model } from "mongoose";

export interface IEventProposal extends Document {
  eventName: string;
  society: string;
  category: string;
  proposedDate: Date;
  alternateDate?: Date;
  venue: string;
  expectedFootfall?: number;
  estimatedBudget?: string;
  eventIdea: string;
  requirements?: string;
  organizerName: string;
  organizerEmail: string;
  organizerPhone?: string;
  status: "pending" | "reviewed" | "approved" | "declined";
  createdAt: Date;
  updatedAt: Date;
}

const EventProposalSchema = new Schema<IEventProposal>(
  {
    eventName: { type: String, required: true, trim: true, maxlength: 140 },
    society: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    proposedDate: { type: Date, required: true },
    alternateDate: { type: Date },
    venue: { type: String, required: true, trim: true, maxlength: 120 },
    expectedFootfall: { type: Number, min: 1, max: 100000 },
    estimatedBudget: { type: String, trim: true, maxlength: 80 },
    eventIdea: { type: String, required: true, trim: true, maxlength: 2500 },
    requirements: { type: String, trim: true, maxlength: 1000 },
    organizerName: { type: String, required: true, trim: true, maxlength: 100 },
    organizerEmail: { type: String, required: true, trim: true, lowercase: true },
    organizerPhone: { type: String, trim: true, maxlength: 20 },
    status: {
      type: String,
      enum: ["pending", "reviewed", "approved", "declined"],
      default: "pending",
    },
  },
  { timestamps: true }
);

export const EventProposal: Model<IEventProposal> =
  mongoose.models.EventProposal ||
  mongoose.model<IEventProposal>("EventProposal", EventProposalSchema);
