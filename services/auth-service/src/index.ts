import express from 'express';
import { setAuthRoutes } from './routes/auth.routes';
import connectDB from './config/database';
import passport from './config/passport.config';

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

app.use(express.json());

// Inicializar Passport
app.use(passport.initialize());

setAuthRoutes(app);

app.listen(PORT, () => {
    console.log(`🚀 Auth service is running on http://localhost:${PORT}`);
});