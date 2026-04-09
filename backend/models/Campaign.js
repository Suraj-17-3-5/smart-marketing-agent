const mongoose = require('mongoose');

const campaignSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  productName: { type: String, required: true },
  audience: { type: String, required: true },
  goal: { type: String, required: true },
  tone: { type: String, default: 'neutral' },
  status: { type: String, default: 'draft' },
  
  // Storage for generated variations
  captions: [{ text: String, language: String, engagementScore: Number }],
  taglines: [{ text: String, language: String, engagementScore: Number }],
  adCopies: [{ text: String, language: String, engagementScore: Number }],
  
  // Optimizer selected combination
  optimizerResult: {
    platforms: [String],
    timeSlots: [String],
    bestVariantIndex: Number,
    expectedEngagement: Number
  },
  
  // Stored RAG Context for presentation
  ragContext: String,

  // Social Publisher log
  publishHistory: [{
    platform: String,
    variantIndex: Number,
    mockLiveUrl: String,
    publishedAt: { type: Date, default: Date.now }
  }]
}, { timestamps: true });

module.exports = mongoose.model('Campaign', campaignSchema);
