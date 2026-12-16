import mongoose from "mongoose";

const promptSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
    description: { type: String, trim: true, maxlength: 300, default: "" },
    content: { type: String, required: true, maxlength: 30000 },
    category: { type: String, trim: true, maxlength: 40, default: "General" },
    isLocked: { type: Boolean, default: false },
    lockCodeHash: { type: String, default: null, select: false },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  },
  { timestamps: true },
);

promptSchema.index({ userId: 1, updatedAt: -1 });

const Prompt = mongoose.models.Prompt || mongoose.model("Prompt", promptSchema);
export default Prompt;
