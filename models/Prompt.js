import mongoose from "mongoose";

const promptSchema = new mongoose.Schema(
  {
    box: { type: String, required: true, maxlength: 400000 },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  },
  { timestamps: true },
);

promptSchema.index({ userId: 1, updatedAt: -1 });

const Prompt = mongoose.models.Prompt || mongoose.model("Prompt", promptSchema);
export default Prompt;
