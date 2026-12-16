import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 60 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
    vaultFingerprint: { type: String, select: false, match: /^[0-9a-f]{64}$/ },
    vaultEnvelope: { type: mongoose.Schema.Types.Mixed, select: false },
    passwordHash: { type: String, required: true, select: false },
  },
  { timestamps: true },
);

const User = mongoose.models.User || mongoose.model("User", userSchema);
export default User;
