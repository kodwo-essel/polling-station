import mongoose, { Schema, Document } from "mongoose";

export interface IVoterGroup extends Document {
  name: string;
  description?: string;
  adminId: mongoose.Types.ObjectId;
  createdAt: Date;
}

const VoterGroupSchema: Schema = new Schema({
  name: {
    type: String,
    required: true,
  },
  description: {
    type: String,
  },
  adminId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.models.VoterGroup || mongoose.model<IVoterGroup>("VoterGroup", VoterGroupSchema);
