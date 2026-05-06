import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { initStorage } from './services/storage.js';
import routes from './routes.js';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Serve uploaded images
app.use('/api/uploads', express.static(path.join(process.cwd(), 'uploads')));

// API routes
app.use('/api', routes);

// Initialize storage directories
initStorage();

app.listen(PORT, () => {
  console.log(`[Server] Running on http://localhost:${PORT}`);
});
