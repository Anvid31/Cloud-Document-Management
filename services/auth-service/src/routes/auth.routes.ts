import { Router, Application } from 'express';
import AuthController from '../controllers/auth.controller';
import { registerValidation, loginValidation } from '../validators/auth.validator';
import passport from '../config/passport.config';
import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import UserModel from '../models/user.model';

const router = Router();
const authController = new AuthController();

// Middleware para verificar JWT
const verifyToken = async (req: Request, res: Response, next: any) => {
    try {
        const authHeader = req.headers.authorization;
        
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                success: false,
                message: 'Token no proporcionado'
            });
        }

        const token = authHeader.substring(7);
        const secret = process.env.JWT_SECRET || 'default_secret_change_in_production';
        
        const decoded = jwt.verify(token, secret) as { userId: string };
        const user = await UserModel.findById(decoded.userId);
        
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Usuario no encontrado'
            });
        }

        req.user = user;
        next();
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: 'Token inválido'
        });
    }
};

export const setAuthRoutes = (app: Application) => {
    // Registro con validación
    router.post('/register', registerValidation, authController.register);
    
    // Login con validación
    router.post('/login', loginValidation, authController.login);
    
    // Obtener datos del usuario autenticado
    router.get('/me', verifyToken, authController.me);
    
    // Verificar si OAuth está habilitado
    const isGoogleEnabled = !!process.env.GOOGLE_CLIENT_ID && !!process.env.GOOGLE_CLIENT_SECRET;
    const isGithubEnabled = !!process.env.GITHUB_CLIENT_ID && !!process.env.GITHUB_CLIENT_SECRET;
    
    // Google OAuth - solo si está configurado
    if (isGoogleEnabled) {
        router.get('/google', 
            passport.authenticate('google', { 
                scope: ['profile', 'email'],
                session: false 
            })
        );
        
        router.get('/google/callback',
            passport.authenticate('google', { 
                session: false,
                failureRedirect: 'http://localhost:3004/login?error=google_failed' 
            }),
            authController.oauthCallback
        );
    } else {
        router.get('/google', (req: Request, res: Response) => {
            res.status(503).json({
                success: false,
                message: 'Google OAuth no está configurado. Por favor configura GOOGLE_CLIENT_ID y GOOGLE_CLIENT_SECRET.'
            });
        });
    }
    
    // GitHub OAuth - solo si está configurado
    if (isGithubEnabled) {
        router.get('/github',
            passport.authenticate('github', { 
                scope: ['user:email'],
                session: false 
            })
        );
        
        router.get('/github/callback',
            passport.authenticate('github', { 
                session: false,
                failureRedirect: 'http://localhost:3004/login?error=github_failed' 
            }),
            authController.oauthCallback
        );
    } else {
        router.get('/github', (req: Request, res: Response) => {
            res.status(503).json({
                success: false,
                message: 'GitHub OAuth no está configurado. Por favor configura GITHUB_CLIENT_ID y GITHUB_CLIENT_SECRET.'
            });
        });
    }
    
    app.use('/', router);
};