const express = require("express");

const router = express.Router();

const {
    createVisitor,
    getVisitors,
    getVisitorById,
    updateVisitor,
    deleteVisitor
} = require("../controllers/visitorController");

const protect = require("../middlewares/authMiddleware");

// Protect all visitor routes with JWT auth middleware
router.use(protect);

router.post("/", createVisitor);
router.get("/", getVisitors);
router.get("/:id", getVisitorById);
router.put("/:id", updateVisitor);
router.delete("/:id", deleteVisitor);

module.exports = router;
