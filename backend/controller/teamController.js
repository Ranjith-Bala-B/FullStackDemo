const Team = require("../models/team");
const User = require("../models/user");

const getTeam = async (req, res) => {
    try {
        const members = await Team.find({
            userId: req.user.id
        }).populate("memberUserId", "name email").sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            data: members.map((member) => ({
                ...member.toObject(),
                name: member.memberUserId?.name || member.name,
                email: member.memberUserId?.email || member.email
            }))
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const getTeamMember = async (req, res) => {
    try {
        const member = await Team.findOne({
            _id: req.params.id,
            userId: req.user.id
        }).populate("memberUserId", "name email");

        if (!member) {
            return res.status(404).json({
                success: false,
                message: "Team member not found"
            });
        }

        res.status(200).json({
            success: true,
            data: member
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const addTeamMember = async (req, res) => {
    try {
        const { userId, role, department } = req.body;

        if (!userId || !role || !department) {
            return res.status(400).json({
                success: false,
                message: "Please select a user and provide role and department"
            });
        }

        if (!["Developer", "Team Lead", "Designer", "Project Manager"].includes(role)) {
            return res.status(400).json({
                success: false,
                message: "Invalid role"
            });
        }

        if (!["Development", "Design", "Management", "Marketing", "Operations"].includes(department)) {
            return res.status(400).json({
                success: false,
                message: "Invalid department"
            });
        }

        if (!require("mongoose").Types.ObjectId.isValid(userId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID"
            });
        }

        const existingUser = await User.findById(userId).select("_id name email");

        if (!existingUser) {
            return res.status(404).json({
                success: false,
                message: "Registered user not found"
            });
        }

        if (String(existingUser._id) === String(req.user.id)) {
            return res.status(400).json({
                success: false,
                message: "You cannot add yourself to your team"
            });
        }

        const existingMember = await Team.findOne({
            userId: req.user.id,
            memberUserId: existingUser._id
        });

        if (existingMember) {
            return res.status(409).json({
                success: false,
                message: "This user already exists in your team"
            });
        }

        const member = await Team.create({
            name: existingUser.name,
            email: existingUser.email,
            role,
            department,
            userId: req.user.id,
            memberUserId: existingUser._id
        });

        res.status(201).json({
            success: true,
            message: "Team member added successfully",
            data: member
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "This user already exists in your team"
            });
        }

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const updateTeamMember = async (req, res) => {
    try {
        const { role, department } = req.body;

        const member = await Team.findOne({
            _id: req.params.id,
            userId: req.user.id
        });

        if (!member) {
            return res.status(404).json({
                success: false,
                message: "Team member not found"
            });
        }

        if (role !== undefined) {
            if (!["Developer", "Team Lead", "Designer", "Project Manager"].includes(role)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid role"
                });
            }
            member.role = role;
        }

        if (department !== undefined) {
            if (!["Development", "Design", "Management", "Marketing", "Operations"].includes(department)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid department"
                });
            }
            member.department = department;
        }

        await member.save();

        res.status(200).json({
            success: true,
            message: "Team member updated successfully",
            data: member
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const deleteTeamMember = async (req, res) => {
    try {
        const member = await Team.findOneAndDelete({
            _id: req.params.id,
            userId: req.user.id
        });

        if (!member) {
            return res.status(404).json({
                success: false,
                message: "Team member not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Team member deleted successfully"
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    getTeam,
    getTeamMember,
    addTeamMember,
    updateTeamMember,
    deleteTeamMember
};