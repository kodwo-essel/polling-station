import mongoose, { Schema, Document } from "mongoose";

export interface IElection extends Document {
  title: string;
  description?: string;
  startDate: Date;
  endDate: Date;
  status: "Scheduled" | "Active" | "Paused" | "Completed";
  adminId: mongoose.Types.ObjectId;
  voterGroupId: mongoose.Types.ObjectId;
  
  // Geofencing
  isGeofenced?: boolean;
  locationLat?: number;
  locationLng?: number;
  locationRadius?: number; // in meters

  createdAt: Date;
}

const ElectionSchema: Schema = new Schema({
  title: { type: String, required: true },
  description: { type: String },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  status: { type: String, enum: ["Scheduled", "Active", "Paused", "Completed"], default: "Scheduled" },
  
  // Geofencing
  isGeofenced: { type: Boolean, default: false },
  locationLat: { type: Number },
  locationLng: { type: Number },
  locationRadius: { type: Number, default: 50 },
  
  adminId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  voterGroupId: { type: mongoose.Schema.Types.ObjectId, ref: "VoterGroup", required: true },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.models.Election || mongoose.model<IElection>("Election", ElectionSchema);
