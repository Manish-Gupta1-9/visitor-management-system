const mongoose = require("mongoose");
const Visitor = require("../models/Visitor");

// Helper to format Mongoose validation errors consistently
const handleControllerError = (res, error, fallbackMessage) => {
    if (error.name === "ValidationError") {
        const message = Object.values(error.errors)
            .map((err) => err.message)
            .join(", ");
        return res.status(400).json({
            success: false,
            message
        });
    }

    console.error(fallbackMessage, error.message);
    return res.status(500).json({
        success: false,
        message: fallbackMessage
    });
};

// REGISTER VISITOR - POST /api/visitors
const createVisitor = async (req, res) => {
    try {
        const { name, phone, email, address } = req.body;

        if (
            !name || !name.trim() ||
            !phone || !phone.trim() ||
            !email || !email.trim() ||
            !address || !address.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide name, phone, email and address"
            });
        }

        const visitor = await Visitor.create({
            name: name.trim(),
            phone: phone.trim(),
            email: email.trim().toLowerCase(),
            address: address.trim()
        });

        return res.status(201).json({
            success: true,
            message: "Visitor registered successfully",
            data: visitor
        });
    } catch (error) {
        return handleControllerError(res, error, "Server error while registering visitor");
    }
};

// LIST VISITORS - GET /api/visitors
const getVisitors = async (req, res) => {
    try {
        const { search } = req.query;
        const filter = {};

        if (search && search.trim()) {
            const regex = new RegExp(search.trim(), "i");
            filter.$or = [
                { name: regex },
                { phone: regex },
                { email: regex }
            ];
        }

        const visitors = await Visitor.find(filter).sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            message: "Visitors fetched successfully",
            count: visitors.length,
            data: visitors
        });
    } catch (error) {
        return handleControllerError(res, error, "Server error while fetching visitors");
    }
};

// GET ONE VISITOR - GET /api/visitors/:id
const getVisitorById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid visitor ID"
            });
        }

        const visitor = await Visitor.findById(id);

        if (!visitor) {
            return res.status(404).json({
                success: false,
                message: "Visitor not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Visitor fetched successfully",
            data: visitor
        });
    } catch (error) {
        return handleControllerError(res, error, "Server error while fetching visitor");
    }
};

// UPDATE VISITOR - PUT /api/visitors/:id
const updateVisitor = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid visitor ID"
            });
        }

        const updates = {};
        const allowedFields = ["name", "phone", "email", "address"];

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                const value = String(req.body[field]).trim();
                if (!value) {
                    return res.status(400).json({
                        success: false,
                        message: `${field} cannot be empty`
                    });
                }
                updates[field] = field === "email" ? value.toLowerCase() : value;
            }
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: "Please provide at least one field to update"
            });
        }

        const visitor = await Visitor.findByIdAndUpdate(id, updates, {
            new: true,
            runValidators: true
        });

        if (!visitor) {
            return res.status(404).json({
                success: false,
                message: "Visitor not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Visitor updated successfully",
            data: visitor
        });
    } catch (error) {
        return handleControllerError(res, error, "Server error while updating visitor");
    }
};

// DELETE VISITOR - DELETE /api/visitors/:id
const deleteVisitor = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid visitor ID"
            });
        }

        const visitor = await Visitor.findByIdAndDelete(id);

        if (!visitor) {
            return res.status(404).json({
                success: false,
                message: "Visitor not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Visitor deleted successfully",
            data: visitor
        });
    } catch (error) {
        return handleControllerError(res, error, "Server error while deleting visitor");
    }
};

module.exports = {
    createVisitor,
    getVisitors,
    getVisitorById,
    updateVisitor,
    deleteVisitor
};
