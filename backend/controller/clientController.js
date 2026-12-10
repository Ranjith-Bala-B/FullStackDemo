const Client = require("../models/client");

const createClient = async (req, res, next) => {
    try {
        const {
            clientName,
            companyName,
            email,
            phone,
            address,
            clientType,
            notes
        } = req.body;

        const client = await Client.create({
            clientName,
            companyName,
            email,
            phone,
            address,
            clientType,
            notes,
            userId: req.user.id
        });

        res.status(201).json({
            success: true,
            message: "Client created successfully",
            data: client
        });
    } catch (error) {
        next(error);
    }
};

const getMyClients = async (req, res, next) => {
    try {
        const clients = await Client.find({
            userId: req.user.id
        }).sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            data: clients
        });
    } catch (error) {
        next(error);
    }
};

const updateClient = async (req, res, next) => {
    try {
        const {
            clientName,
            companyName,
            email,
            phone,
            address,
            clientType,
            status,
            notes
        } = req.body;

        const client = await Client.findOneAndUpdate(
            {
                _id: req.params.id,
                userId: req.user.id
            },
            {
                clientName,
                companyName,
                email,
                phone,
                address,
                clientType,
                status,
                notes
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!client) {
            return res.status(404).json({
                success: false,
                message: "Client not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Client updated successfully",
            data: client
        });
    } catch (error) {
        next(error);
    }
};

const deleteClient = async (req, res, next) => {
    try {
        const client = await Client.findOneAndDelete({
            _id: req.params.id,
            userId: req.user.id
        });

        if (!client) {
            return res.status(404).json({
                success: false,
                message: "Client not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Client deleted successfully"
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createClient,
    getMyClients,
    updateClient,
    deleteClient
};