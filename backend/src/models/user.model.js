import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 8,
      select: false,
    },
    role: {
      type: String,
      enum: ["user", "partner"],
      default: "user",
    },
    partnerStatus: {
      type: String,
      enum: ["not_applicable", "pending", "approved", "rejected"],
      default: "not_applicable",
    },
    restaurantName: {
      type: String,
      trim: true,
      minlength: 2,
      maxlength: 150,
      required() {
        return this.role === "partner";
      },
    },
    address: {
      type: String,
      trim: true,
      minlength: 5,
      maxlength: 300,
      required() {
        return this.role === "partner";
      },
    },
    avatar: {
      type: String,
      default: "",
      trim: true,
    },
  },
  { timestamps: true },
);

const User = mongoose.models.User || mongoose.model("User", userSchema);

export default User;
