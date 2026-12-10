const express = require("express");
const router = express.Router();

const { createTask, getMyTasks, deleteTask, updateTask} = require("../controller/taskController");
const authmiddleware = require("../middleware/authmiddleware");

router.post("/create", authmiddleware, createTask);
router.get("/mytasks", authmiddleware, getMyTasks);
router.put("/update/:id", authmiddleware, updateTask);
router.delete("/delete/:id", authmiddleware, deleteTask);

module.exports = router;