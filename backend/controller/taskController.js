const Task = require("../models/task");

const createTask = async (req, res, next) => {
    try {
        const { title, description, priority, status, startDate, dueDate, estimatedHours, notes } = req.body;

        const task = await Task.create({title, description, priority, status: status || "Pending", startDate, dueDate, estimatedHours, notes, userId: req.user.id});

        res.status(201).json({
            success: true,
            message: "Task created successfully",
            data: task
        });
    } catch (error) {
        next(error);
    }
};

const getMyTasks = async (req, res, next) => {
    try {
        const tasks = await Task.find({
            userId: req.user.id
        });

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
            priority,
            status,
            startDate,
            dueDate,
            estimatedHours,
            notes
        } = req.body;

        if (startDate && dueDate && new Date(dueDate) < new Date(startDate)) {
            return res.status(400).json({
                success: false,
                message: "Due date cannot be before start date"
            });
        }

        const task = await Task.findOneAndUpdate(
            {
                _id: req.params.id,
                userId: req.user.id
            },
            {
                title,
                description,
                priority,
                startDate,
                dueDate,
                estimatedHours,
                notes
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Task updated successfully",
            data: task
        });

    } catch (error) {
        next(error);
    }
};



module.exports = { createTask, getMyTasks, deleteTask, updateTask };