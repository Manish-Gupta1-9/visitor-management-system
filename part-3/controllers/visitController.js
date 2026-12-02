const mongoose = require("mongoose");
const Visit = require("../models/Visit");
const Visitor = require("../models/Visitor");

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

// CHECK IN VISITOR - POST /api/visits/checkin
const checkInVisitor = async (req, res) => {
    try {
        const { visitorId, personToMeet, purpose } = req.body;

        if (
            !visitorId ||
            !personToMeet || !String(personToMeet).trim() ||
            !purpose || !String(purpose).trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide visitorId, personToMeet and purpose"
            });
        }

        if (!mongoose.Types.ObjectId.isValid(visitorId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid visitor ID"
            });
        }

        // Confirm the visitor exists
        const visitor = await Visitor.findById(visitorId);
        if (!visitor) {
            return res.status(404).json({
                success: false,
                message: "Visitor not found"
            });
        }

        // Prevent duplicate active check-in for the same visitor
        const activeVisit = await Visit.findOne({
            visitorId,
            exitTime: null
        });

        if (activeVisit) {
            return res.status(409).json({
                success: false,
                message: "Visitor is already checked in"
            });
        }

        // Set entryTime on the server; exitTime remains null until checkout
        const visit = await Visit.create({
            visitorId,
            personToMeet: String(personToMeet).trim(),
            purpose: String(purpose).trim(),
            entryTime: new Date(),
            exitTime: null
        });

        await visit.populate("visitorId", "name phone email address");

        return res.status(201).json({
            success: true,
            message: "Visitor checked in successfully",
            data: visit
        });
    } catch (error) {
        return handleControllerError(res, error, "Server error during check-in");
    }
};

// CHECK OUT VISITOR - PUT /api/visits/checkout/:id
const checkOutVisitor = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid visit ID"
            });
        }

        const visit = await Visit.findById(id);

        if (!visit) {
            return res.status(404).json({
                success: false,
                message: "Visit record not found"
            });
        }

        // Prevent a second checkout on an already closed visit
        if (visit.exitTime !== null) {
            return res.status(400).json({
                success: false,
                message: "Visitor has already checked out"
            });
        }

        visit.exitTime = new Date();
        await visit.save();
        await visit.populate("visitorId", "name phone email address");

        return res.status(200).json({
            success: true,
            message: "Visitor checked out successfully",
            data: visit
        });
    } catch (error) {
        return handleControllerError(res, error, "Server error during check-out");
    }
};

// LIST ALL VISITS - GET /api/visits
const getVisits = async (req, res) => {
    try {
        const visits = await Visit.find()
            .populate("visitorId", "name phone email address")
            .sort({ entryTime: -1 });

        return res.status(200).json({
            success: true,
            message: "Visits fetched successfully",
            count: visits.length,
            data: visits
        });
    } catch (error) {
        return handleControllerError(res, error, "Server error while fetching visits");
    }
};

// LIST ACTIVE VISITS (exitTime is null) - GET /api/visits/active
const getActiveVisits = async (req, res) => {
    try {
        const visits = await Visit.find({ exitTime: null })
            .populate("visitorId", "name phone email address")
            .sort({ entryTime: -1 });

        return res.status(200).json({
            success: true,
            message: "Active visits fetched successfully",
            count: visits.length,
            data: visits
        });
    } catch (error) {
        return handleControllerError(res, error, "Server error while fetching active visits");
    }
};

module.exports = {
    checkInVisitor,
    checkOutVisitor,
    getVisits,
    getActiveVisits
};
