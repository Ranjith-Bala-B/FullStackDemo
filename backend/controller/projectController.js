const Project = require("../models/project");

const createProject = async (req, res, next) => {
    try {
        const {
            name,
            description,
            category,
            clientName,
            progress,
            startDate,
            deadline,
            priority,
            technologies,
            githubUrl,
            liveDemoUrl
        } = req.body;

        if (new Date(deadline) < new Date(startDate)) {
            return res.status(400).json({
                success: false,
                message: "Deadline cannot be before start date"
            });
        }

        const project = await Project.create({
            name,
            description,
            category,
            clientName,
            progress,
            startDate,
            deadline,
            priority,
            technologies,
            githubUrl,
            liveDemoUrl,
            userId: req.user.id
        });

        res.status(201).json({
            success: true,
            message: "Project created successfully",
            data: project
        });

    } catch (error) {
        next(error);
    }
};

const getMyProjects = async (req, res, next) => {
    try {
        const projects = await Project.find({
            userId: req.user.id
        }).sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            data: projects
        });

    } catch (error) {
        next(error);
    }
};

const updateProject = async (req, res, next) => {
    try {
        const {
            name,
            description,
            category,
            clientName,
            progress,
            startDate,
            deadline,
            priority,
            status,
            technologies,
            githubUrl,
            liveDemoUrl
        } = req.body;

        if (startDate && deadline && new Date(deadline) < new Date(startDate)) {
            return res.status(400).json({
                success: false,
                message: "Deadline cannot be before start date"
            });
        }

        const project = await Project.findOneAndUpdate(
            {
                _id: req.params.id,
                userId: req.user.id
            },
            {
                name,
                description,
                category,
                clientName,
                progress,
                startDate,
                deadline,
                priority,
                status,
                technologies,
                githubUrl,
                liveDemoUrl
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Project updated successfully",
            data: project
        });

    } catch (error) {
        next(error);
    }
};

const deleteProject = async (req, res, next) => {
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
        next(error);
    }
};

module.exports = {
    createProject,
    getMyProjects,
    updateProject,
    deleteProject
};