const express = require("express");
const router = express.Router();

const {
    createProject,
    getMyProjects,
    updateProject,
    deleteProject
} = require("../controller/projectController");

const authmiddleware = require("../middleware/authmiddleware");

router.post("/create", authmiddleware, createProject);
router.get("/myprojects", authmiddleware, getMyProjects);
router.put("/update/:id", authmiddleware, updateProject);
router.delete("/delete/:id", authmiddleware, deleteProject);

module.exports = router;