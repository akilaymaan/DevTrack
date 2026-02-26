import mongoose from "mongoose";

const UserSchema = new mongoose.Schema({
    name: { type: String },
    email: { type: String, unique: true },
    image: { type: String },
    emailVerified: { type: Date },
}, { timestamps: true });

// Check if model already exists before exporting to avoid Mongoose OverwriteModelError
export default mongoose.models.User || mongoose.model("User", UserSchema);
