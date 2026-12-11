const mongoose = require("mongoose");
const teamSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },
        email: {
            type: String,
            required: true,
            trim: true,
            lowercase: true
        },
        role: {
            type: String,
            required: true
        },
        department: {
            type: String,
            required: true
        },
        status: {
            type: String,
            enum: ["Active", "Inactive"],
            default: "Active"
        },
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        memberUserId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        }
    },
    {
        timestamps: true
    }
);

teamSchema.index(
    { userId: 1, memberUserId: 1 },
    { unique: true }
);

module.exports = mongoose.model("Team", teamSchema);