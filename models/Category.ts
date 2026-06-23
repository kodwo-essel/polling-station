import mongoose, { Schema, Document } from "mongoose";

export interface ICategory extends Document {
  title: string;
  description?: string;
  electionId: mongoose.Types.ObjectId;
  createdAt: Date;
}

const CategorySchema: Schema = new Schema({
  title: { type: String, required: true },
  description: { type: String },
  electionId: { type: mongoose.Schema.Types.ObjectId, ref: "Election", required: true },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.models.Category || mongoose.model<ICategory>("Category", CategorySchema);
