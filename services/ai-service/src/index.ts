import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import chatRoutes from './routes/chat.routes';
import documentRoutes from './routes/document.routes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3005;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/ai/chat', chatRoutes);
app.use('/api/ai/documents', documentRoutes);

// Health check
app.get('/health', (req: Request, res: Response) => {
    res.json({ 
        status: 'ok', 
        service: 'ai-service',
        timestamp: new Date().toISOString()
    });
});

app.listen(PORT, () => {
    console.log(`🤖 AI Service running on port ${PORT}`);
    console.log(`📡 Ollama endpoint: ${process.env.OLLAMA_BASE_URL || 'http://ollama:11434'}`);
});
