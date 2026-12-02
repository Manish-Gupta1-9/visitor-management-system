const express = require("express");

const router = express.Router();

const {
    checkInVisitor,
    checkOutVisitor,
    getVisits,
    getActiveVisits
} = require("../controllers/visitController");

const protect = require("../middlewares/authMiddleware");

// Protect all visit routes with JWT auth middleware
router.use(protect);

router.post("/checkin", checkInVisitor);
router.put("/checkout/:id", checkOutVisitor);
router.get("/", getVisits);
router.get("/active", getActiveVisits);

module.exports = router;
