import express from 'express';
import { createProxyMiddleware } from 'http-proxy-middleware';
import routesConfig from './config/routes.config';

const app = express();
const PORT = process.env.PORT || 3000;

// Aumentar límite de payload para documentos grandes
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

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

// Set up proxy routes
routesConfig.forEach(route => {
    app.use(route.path, createProxyMiddleware({ 
        target: route.target, 
        changeOrigin: true,
        ws: true,
        followRedirects: false, // No seguir redirects, dejar que el navegador lo haga
        pathRewrite: {
            [`^${route.path}`]: '', // Elimina el prefijo de la ruta
        }
    }));
});

// Start the server
app.listen(PORT, () => {
    console.log(`API Gateway is running on http://localhost:${PORT}`);
});