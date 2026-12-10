
const express = require("express");
const router = express.Router();

const {
    addTeamMember,
    getTeam,
    updateTeamMember,
    deleteTeamMember
} = require("../controller/teamController");

const authmiddleware = require("../middleware/authmiddleware");

router.post("/create", authmiddleware, addTeamMember);
router.get("/myteam", authmiddleware, getTeam);
router.put("/update/:id", authmiddleware, updateTeamMember);
router.delete("/delete/:id", authmiddleware, deleteTeamMember);

module.exports = router;
