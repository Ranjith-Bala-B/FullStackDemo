const Task = require("../models/task");
const Project = require("../models/project");

const validateAssignment = async (projectId, assignedTo, userId) => {
    const project = await Project.findOne({
        _id: projectId,
        userId: userId
    });

    if (!project) {
        throw new Error("Invalid project selected.");
    }

    const isMember = project.teamMembers.some(
        (memberId) => memberId.toString() === assignedTo.toString()
    );

    if (!isMember) {
        throw new Error("Selected user is not a member of this project.");
    }

    return project;
};

const createTask = async (req, res, next) => {
    try {
        const {
            title,
            description,
            projectId,
            assignedTo,
            priority,
            status,
            startDate,
            dueDate,
            estimatedHours,
            notes
        } = req.body;

        if (!projectId || !assignedTo) {
            return res.status(400).json({
                success: false,
                message: "Please select a project and a team member."
            });
        }

        if (new Date(dueDate) < new Date(startDate)) {
            return res.status(400).json({
                success: false,
                message: "Due date cannot be before start date."
            });
        }

        await validateAssignment(projectId, assignedTo, req.user.id);

        const task = await Task.create({
            title,
            description,
            projectId,
            assignedTo,
            priority,
            status: status || "Pending",
            startDate,
            dueDate,
            estimatedHours,
            notes,
            userId: req.user.id
        });

        const populatedTask = await Task.findById(task._id)
            .populate("projectId", "name")
            .populate("assignedTo", "name email");

        res.status(201).json({
            success: true,
            message: "Task created successfully",
            data: populatedTask
        });

    } catch (error) {
        next(error);
    }
};

const getMyTasks = async (req, res, next) => {
    try {
        const tasks = await Task.find({
            userId: req.user.id
        })
            .populate("projectId", "name")
            .populate("assignedTo", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            data: tasks
        });

    } catch (error) {
        next(error);
    }
};

const deleteTask = async (req, res, next) => {
    try {
        const task = await Task.findOneAndDelete({
            _id: req.params.id,
            userId: req.user.id
        });

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Task deleted successfully"
        });

    } catch (error) {
        next(error);
    }
};

const updateTask = async (req, res, next) => {
    try {
        const {
            title,
            description,
            projectId,
            assignedTo,
            priority,
            status,
            startDate,
            dueDate,
            estimatedHours,
            notes
        } = req.body;

        const task = await Task.findOne({
            _id: req.params.id,
            userId: req.user.id
        });

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        const updatedProjectId = projectId || task.projectId;
        const updatedAssignedTo = assignedTo || task.assignedTo;
        const updatedStartDate = startDate || task.startDate;
        const updatedDueDate = dueDate || task.dueDate;

        if (new Date(updatedDueDate) < new Date(updatedStartDate)) {
            return res.status(400).json({
                success: false,
                message: "Due date cannot be before start date."
            });
        }

        await validateAssignment(
            updatedProjectId,
            updatedAssignedTo,
            req.user.id
        );

        task.title = title ?? task.title;
        task.description = description ?? task.description;
        task.projectId = updatedProjectId;
        task.assignedTo = updatedAssignedTo;
        task.priority = priority ?? task.priority;
        task.status = status ?? task.status;
        task.startDate = updatedStartDate;
        task.dueDate = updatedDueDate;
        task.estimatedHours = estimatedHours ?? task.estimatedHours;
        task.notes = notes ?? task.notes;

        await task.save();

        const updatedTask = await Task.findById(task._id)
            .populate("projectId", "name")
            .populate("assignedTo", "name email");

        res.status(200).json({
            success: true,
            message: "Task updated successfully",
            data: updatedTask
        });

    } catch (error) {
        next(error);
    }
};

module.exports = {
    createTask,
    getMyTasks,
    deleteTask,
    updateTask
};