import mongoose, { Schema, Document } from "mongoose";

export interface IVoter extends Document {
  name: string;
  email: string;
  photoUrl?: string;
  voterGroupId: mongoose.Types.ObjectId;
  votedElections: mongoose.Types.ObjectId[];
  createdAt: Date;
}

const VoterSchema: Schema = new Schema({
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
  },
  photoUrl: {
    type: String,
  },
  voterGroupId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "VoterGroup",
    required: true,
  },
  votedElections: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: "Election",
  }],
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.models.Voter || mongoose.model<IVoter>("Voter", VoterSchema);
