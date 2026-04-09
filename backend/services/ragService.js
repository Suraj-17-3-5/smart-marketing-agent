const RAGData = require('../models/RAGData');
const { GoogleGenAI } = require('@google/genai');

const apiKey = process.env.GEMINI_API_KEY;
let ai;
if (apiKey) { ai = new GoogleGenAI({ apiKey }); }

// Helper to compute cosine similarity between two vectors
function cosineSimilarity(vecA, vecB) {
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

// Fallback logic to generate an embedding locally without API 
// Uses a simple hashing strategy mapped to a float array of size 64
function generateMockEmbedding(text) {
  const vec = new Array(64).fill(0);
  const words = text.toLowerCase().split(/\W+/);
  words.forEach((word) => {
    let hash = 0;
    for (let i = 0; i < word.length; i++) {
      hash = (Math.imul(31, hash) + word.charCodeAt(i)) | 0;
    }
    const index = Math.abs(hash) % 64;
    vec[index] += 1;
  });
  // Normalize vector
  let norm = 0;
  for (let i=0; i<64; i++) norm += vec[i]*vec[i];
  if(norm>0){
    for (let i=0; i<64; i++) vec[i] = vec[i]/Math.sqrt(norm);
  }
  return vec;
}

exports.getEmbedding = async (text) => {
  if (ai) {
    try {
      const response = await ai.models.embedContent({
        model: 'text-embedding-004',
        contents: text,
      });
      return response.embeddings[0].values;
    } catch (e) {
      console.error("Embedding API failed, using fallback:", e);
      return generateMockEmbedding(text);
    }
  }
  return generateMockEmbedding(text);
};

exports.retrieveContext = async (queryText) => {
  const queryEmbedding = await this.getEmbedding(queryText);
  // Fetch all RAGData
  const allData = await RAGData.find({});
  if (allData.length === 0) return "";

  // Manually rank by cosine similarity
  // Note: For a real Vector DB plugin like Atlas Vector Search, we would use $vectorSearch
  // But for MVP, this naive in-memory sorting perfectly matches the requirement.
  const scored = allData.map(doc => {
    // if dimensions mismatch (e.g. mock vs API), we just use length 0 and score 0
    let score = 0;
    if(doc.embedding && queryEmbedding && doc.embedding.length === queryEmbedding.length){
       score = cosineSimilarity(queryEmbedding, doc.embedding);
    }
    return { doc, score };
  });

  scored.sort((a, b) => b.score - a.score);
  const topK = scored.slice(0, 3).map(s => s.doc.text);
  
  return topK.join("\\n---\\n");
};

exports.addDocument = async (text, metadata) => {
  const embedding = await this.getEmbedding(text);
  const doc = new RAGData({ text, metadata, embedding });
  await doc.save();
  return doc;
};

// Seed function if DB is empty
exports.seedInitialData = async () => {
    const count = await RAGData.countDocuments();
    if(count === 0) {
        const samples = [
            "Previous smartphone launch campaign: High engagement when focusing on camera features and premium design. Tone: Premium.",
            "Holiday sale strategy for electronics: Urgency and humor led to 30% increase in clicks. Taglines included 'Don't wait, activate!'. Tone: Funny.",
            "Health supplement launch: Emotional connection and trust-building were key. Audience resonated tightly with family health themes. Tone: Emotional."
        ];
        for(let s of samples){
            await this.addDocument(s, { source: 'Initial Seed' });
        }
        console.log("RAG Data seeded.");
    }
}
