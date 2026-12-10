const express = require("express");
const router = express.Router();

const {
    createClient,
    getMyClients,
    updateClient,
    deleteClient
} = require("../controller/clientController");

const authmiddleware = require("../middleware/authmiddleware");

router.post("/create", authmiddleware, createClient);
router.get("/myclients", authmiddleware, getMyClients);
router.put("/update/:id", authmiddleware, updateClient);
router.delete("/delete/:id", authmiddleware, deleteClient);

module.exports = router;