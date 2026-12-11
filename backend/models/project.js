const mongoose = require("mongoose");

const projectschema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String
    },
    category: {
        type: String
    },
    startDate: {
        type: Date,
        required: true
    },
    deadline: {
        type: Date,
        required: true
    },
    priority: {
        type: String,
        enum: ["Low", "Medium", "High"],
        default: "Medium"
    },
    status: {
        type: String,
        enum: ["Planning", "In Progress", "Completed", "On Hold"],
        default: "Planning"
    },
    technologies: {
        type: String
    },
    githubUrl: {
        type: String
    },
    liveDemoUrl: {
        type: String
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    clientName: {
        type: String,
        trim: true,
        default: ""
    },
    progress: {
        type: Number,
        min: 0,
        max: 100,
        default: 0
    },
    teamMembers: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        }
    ]
}, {
    timestamps: true
});

module.exports = mongoose.model("Project", projectschema);