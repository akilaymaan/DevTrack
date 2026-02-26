import mongoose from "mongoose";

const SavedJobSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    jobId: { type: String, required: true },
    title: { type: String, required: true },
    company: { type: String, required: true },
    url: { type: String, required: true },
    location: { type: String },
}, { timestamps: true });

// Ensure a user cannot save the exact same job twice
SavedJobSchema.index({ userId: 1, jobId: 1 }, { unique: true });

export default mongoose.models.SavedJob || mongoose.model("SavedJob", SavedJobSchema);
