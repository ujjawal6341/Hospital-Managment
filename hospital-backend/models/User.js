import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,
  role: {
    type: String,
    enum: ["doctor", "patient", "admin"],
    default: "patient"
  },
  profileImage: String   // 👈 image path
});

export default mongoose.model("User", userSchema);
