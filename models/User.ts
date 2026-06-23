import mongoose, { Schema, Document } from "mongoose";

export interface IUser extends Document {
  fullName: string;
  organizationName: string;
  email: string;
  passwordHash: string;
  profilePhoto?: string;
  organizationLogo?: string;
  createdAt: Date;
}

const UserSchema: Schema = new Schema({
  fullName: {
    type: String,
    required: true,
  },
  organizationName: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  passwordHash: {
    type: String,
    required: true,
  },
  profilePhoto: {
    type: String,
  },
  organizationLogo: {
    type: String,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.models.User || mongoose.model<IUser>("User", UserSchema);
