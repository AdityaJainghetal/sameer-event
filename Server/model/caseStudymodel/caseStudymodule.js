// import mongoose from "mongoose";
const mongoose = require("mongoose");
const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CaseStudyCategory",
      required: true,
    },

    author: {
      type: String,
    },

    description: { type: String, required: true },
    images: [{ type: String, required: true }],
  },
  { timestamps: true },
);

module.exports = mongoose.model("CaseStudy", productSchema);
