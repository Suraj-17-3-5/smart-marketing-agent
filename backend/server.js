const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

// Load env vars first (tries root directory then backend directory)
dotenv.config({ path: path.join(__dirname, '../.env') });
dotenv.config();

// Routes
const authRoutes = require('./routes/authRoutes');
const marketingRoutes = require('./routes/marketingRoutes');
const ragRoutes = require('./routes/ragRoutes');
const ragService = require('./services/ragService');

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/adgenius';
// Middleware
app.use(cors());
app.use(express.json());

// Database connection
mongoose.connect(MONGO_URI)
  .then(async () => {
    console.log('MongoDB connected successfully');
    await ragService.seedInitialData();
  })
  .catch(err => console.error('MongoDB connection error:', err));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/marketing', marketingRoutes);
app.use('/api/rag', ragRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', message: 'Adgenius API is running' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
