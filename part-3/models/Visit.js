const mongoose = require("mongoose");

const visitSchema = new mongoose.Schema(
    {
        visitorId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Visitor",
            required: [true, "Visitor ID is required"]
        },

        personToMeet: {
            type: String,
            required: [true, "Person to meet is required"],
            trim: true
        },

        purpose: {
            type: String,
            required: [true, "Purpose of visit is required"],
            trim: true
        },

        entryTime: {
            type: Date,
            required: true,
            default: Date.now
        },

        exitTime: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

visitSchema.set("toJSON", {
    transform: function (document, returnedObject) {
        delete returnedObject.__v;
        return returnedObject;
    }
});

const Visit = mongoose.model("Visit", visitSchema);

module.exports = Visit;
