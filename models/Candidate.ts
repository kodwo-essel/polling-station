import mongoose, { Schema, Document } from "mongoose";

export interface ICandidate extends Document {
  name: string;
  bio?: string;
  photoUrl?: string;
  categoryId: mongoose.Types.ObjectId;
  electionId: mongoose.Types.ObjectId;
  votes: number;
  createdAt: Date;
}

const CandidateSchema: Schema = new Schema({
  name: { type: String, required: true },
  bio: { type: String },
  photoUrl: { type: String },
  categoryId: { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true },
  electionId: { type: mongoose.Schema.Types.ObjectId, ref: "Election", required: true },
  votes: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.models.Candidate || mongoose.model<ICandidate>("Candidate", CandidateSchema);
