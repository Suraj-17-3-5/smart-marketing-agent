const mongoose = require('mongoose');

const ragDataSchema = new mongoose.Schema({
  text: { type: String, required: true },
  metadata: {
    category: String,
    performanceScore: Number,
    source: String
  },
  embedding: { type: [Number], required: true } // Array of floats representing the vector
}, { timestamps: true });

module.exports = mongoose.model('RAGData', ragDataSchema);
