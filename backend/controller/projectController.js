const Project = require("../models/project");
const Team = require("../models/team");

const validateTeamMembers = async (teamMembers, userId) => {
    const memberIds = [...new Set(teamMembers || [])];

    if (memberIds.length === 0) {
        return [];
    }

    const validMembers = await Team.find({
        userId: userId,
        memberUserId: { $in: memberIds },
        status: "Active"
    }).select("memberUserId");

    const validIds = validMembers.map(member =>
        member.memberUserId.toString()
    );

    if (validIds.length !== memberIds.length) {
        throw new Error("One or more selected team members are invalid.");
    }

    return validMembers.map(member => member.memberUserId);
};

const createProject = async (req, res) => {
    try {
        const {
            name,
            description,
            category,
            startDate,
            deadline,
            priority,
            status,
            technologies,
            githubUrl,
            liveDemoUrl,
            clientName,
            progress,
            teamMembers
        } = req.body;

        if (new Date(deadline) < new Date(startDate)) {
            return res.status(400).json({
                success: false,
                message: "Deadline cannot be before start date."
            });
        }

        const validMembers = await validateTeamMembers(
            teamMembers,
            req.user.id
        );

        const project = await Project.create({
            name,
            description,
            category,
            startDate,
            deadline,
            priority,
            status,
            technologies,
            githubUrl,
            liveDemoUrl,
            clientName,
            progress,
            teamMembers: validMembers,
            userId: req.user.id
        });

        const populatedProject = await Project.findById(project._id)
            .populate("teamMembers", "name email");

        res.status(201).json({
            success: true,
            message: "Project created successfully",
            data: populatedProject
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const getMyProjects = async (req, res) => {
    try {
        const projects = await Project.find({
            userId: req.user.id
        })
            .populate("teamMembers", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            data: projects
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const updateProject = async (req, res) => {
    try {
        const {
            name,
            description,
            category,
            startDate,
            deadline,
            priority,
            status,
            technologies,
            githubUrl,
            liveDemoUrl,
            clientName,
            progress,
            teamMembers
        } = req.body;

        const project = await Project.findOne({
            _id: req.params.id,
            userId: req.user.id
        });

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }

        const updatedStartDate = startDate || project.startDate;
        const updatedDeadline = deadline || project.deadline;

        if (new Date(updatedDeadline) < new Date(updatedStartDate)) {
            return res.status(400).json({
                success: false,
                message: "Deadline cannot be before start date."
            });
        }

        let validMembers = project.teamMembers;

        if (teamMembers !== undefined) {
            validMembers = await validateTeamMembers(
                teamMembers,
                req.user.id
            );
        }

        const updatedProject = await Project.findOneAndUpdate(
            {
                _id: req.params.id,
                userId: req.user.id
            },
            {
                name,
                description,
                category,
                startDate,
                deadline,
                priority,
                status,
                technologies,
                githubUrl,
                liveDemoUrl,
                clientName,
                progress,
                teamMembers: validMembers
            },
            {
                new: true,
                runValidators: true
            }
        ).populate("teamMembers", "name email");

        res.status(200).json({
            success: true,
            message: "Project updated successfully",
            data: updatedProject
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const deleteProject = async (req, res) => {
    try {
        const project = await Project.findOneAndDelete({
            _id: req.params.id,
            userId: req.user.id
        });

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Project deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    createProject,
    getMyProjects,
    updateProject,
    deleteProject
};