// import mongoose from "mongoose";
const mongoose = require("mongoose");
const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    
  },
  { timestamps: true },
);

module.exports = mongoose.model("CaseStudyCategory", categorySchema);
