import express from 'express';
import { setDocumentRoutes } from './routes/document.routes';
import folderRoutes from './routes/folder.routes';
import connectDB from './config/database';
import { authMiddleware } from './middleware/auth.middleware';

const app = express();
const PORT = process.env.PORT || 3000;

// Conectar a MongoDB
connectDB();

// CORS Middleware
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
    
    if (req.method === 'OPTIONS') {
        return res.sendStatus(200);
    }
    
    next();
});

// Log all requests
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
    next();
});

// Aumentar límite de payload para documentos grandes (HTML en metadata)
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

setDocumentRoutes(app);

// Rutas de carpetas
app.use('/folders', authMiddleware, folderRoutes);

app.listen(PORT, () => {
    console.log(`🚀 Document service is running on http://localhost:${PORT}`);
});