
const Team = require("../models/team");

const getTeam = async (req, res) => {
    try {
        const members = await Team.find({ userId: req.user.id }).sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            data: members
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
        });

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
        const { name, email, role, department, status } = req.body;

        if (!name || !email || !role || !department) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required fields"
            });
        }

        const existingMember = await Team.findOne({
            email: email.toLowerCase(),
            userId: req.user.id
        });

        if (existingMember) {
            return res.status(409).json({
                success: false,
                message: "This email already exists in your team"
            });
        }

        const member = await Team.create({
            name,
            email,
            role,
            department,
            status: status || "Active",
            userId: req.user.id
        });

        res.status(201).json({
            success: true,
            message: "Team member added successfully",
            data: member
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const updateTeamMember = async (req, res) => {
    try {
        const { name, email, role, department, status } = req.body;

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

        if (email) {
            const existingMember = await Team.findOne({
                email: email.toLowerCase(),
                userId: req.user.id,
                _id: { $ne: req.params.id }
            });

            if (existingMember) {
                return res.status(409).json({
                    success: false,
                    message: "This email already exists in your team"
                });
            }
        }

        member.name = name ?? member.name;
        member.email = email ?? member.email;
        member.role = role ?? member.role;
        member.department = department ?? member.department;
        member.status = status ?? member.status;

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
