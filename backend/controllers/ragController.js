const RAGData = require('../models/RAGData');
const ragService = require('../services/ragService');

exports.getDocuments = async (req, res) => {
  try {
    const docs = await RAGData.find().sort({ createdAt: -1 });
    res.status(200).json(docs);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching knowledge base', error: error.message });
  }
};

exports.addDocument = async (req, res) => {
  try {
    const { text, source, category } = req.body;
    if (!text) return res.status(400).json({ message: 'Text is required' });
    
    // ragService.addDocument computes embedding and saves to DB
    const doc = await ragService.addDocument(text, { source: source || 'User UI', category, performanceScore: 100 });
    res.status(201).json({ message: 'Document added to Vault Context', doc });
  } catch (error) {
    res.status(500).json({ message: 'Error embedding document', error: error.message });
  }
};

exports.deleteDocument = async (req, res) => {
  try {
    const { id } = req.params;
    await RAGData.findByIdAndDelete(id);
    res.status(200).json({ message: 'Document removed from Vault' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting document', error: error.message });
  }
};
