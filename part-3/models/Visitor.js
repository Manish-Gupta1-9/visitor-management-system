const mongoose = require("mongoose");

// Included so Visit.visitorId ref and existence checks work in standalone mode.
// On Day 2 integration, use the single shared models/Visitor.js from Person 2.
const visitorSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Visitor name is required"],
            trim: true
        },

        phone: {
            type: String,
            required: [true, "Phone number is required"],
            trim: true
        },

        email: {
            type: String,
            required: [true, "Email is required"],
            lowercase: true,
            trim: true
        },

        address: {
            type: String,
            required: [true, "Address is required"],
            trim: true
        }
    },
    {
        timestamps: true
    }
);

visitorSchema.set("toJSON", {
    transform: function (document, returnedObject) {
        delete returnedObject.__v;
        return returnedObject;
    }
});

const Visitor = mongoose.model("Visitor", visitorSchema);

module.exports = Visitor;
