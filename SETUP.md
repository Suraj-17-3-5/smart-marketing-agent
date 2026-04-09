# AdGenius: AI Marketing Automation Platform

Thank you for setting up AdGenius! Follow the instructions below to run this complete MERN-stack MVP with Gemini AI integration.

## Prerequisites

1. **Node.js** (v18+)
2. **MongoDB**
   - Ensure MongoDB is running locally (`mongodb://127.0.0.1:27017`) OR get an Atlas URI.
3. **Google Gemini API Key** (Optional)
   - You can get a free API key from Google AI Studio. 
   - *If skipped, the system seamlessly falls back to mock logic.*

## 1. Setup Backend

Open a terminal in the root directory:

\`\`\`bash
cd backend
npm install
\`\`\`

Create a `.env` file in the `backend/` directory:
\`\`\`env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/adgenius
JWT_SECRET=your_super_secret_key
# GEMINI_API_KEY=AIzaSy... (Uncomment and add your key here to use real AI)
\`\`\`

Start the backend server:
\`\`\`bash
node server.js
\`\`\`

> *NOTE: The backend will automatically seed initial context data for the RAG simulator upon first connection to MongoDB.*

## 2. Setup Frontend

Open a **new** terminal in the root directory:

\`\`\`bash
cd frontend
npm run dev
\`\`\`

This will start the Vite server typically on `http://localhost:5173`.

## 3. Usage

1. Open your browser and go to `http://localhost:5173`.
2. **Create an account** (enter any name, email, and password).
3. Post-login, navigate to **New Campaign**.
4. Enter some product details (e.g., "Smart Sunglasses" for "Gen Z" with goal "Lead Generation").
5. Click **Generate Campaign**.
   - With API key: Reaches out to Gemini for text generation and RAG embeddings.
   - Without API key: Uses internal fallback strings and a quick hashing method for mock vectors.
6. Click **Run Performance Optimizer** to see the Quantum-inspired heuristic return optimal deployment strategies!
