import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

// Extender la interfaz Request para incluir userId
declare global {
    namespace Express {
        interface Request {
            userId?: string;
            user?: {
                userId: string;
            };
        }
    }
}

interface JWTPayload {
    userId: string;
    iat?: number;
    exp?: number;
}

const JWT_SECRET = process.env.JWT_SECRET || 'default_secret_change_in_production';

export const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
    try {
        // Obtener token del header Authorization
        const authHeader = req.headers['authorization'];
        
        if (!authHeader) {
            return res.status(401).json({
                success: false,
                message: 'No se proporcionó token de autenticación'
            });
        }

        // El token debe venir en formato: "Bearer <token>"
        const tokenParts = authHeader.split(' ');
        
        if (tokenParts.length !== 2 || tokenParts[0] !== 'Bearer') {
            return res.status(401).json({
                success: false,
                message: 'Formato de token inválido. Use: Bearer <token>'
            });
        }

        const token = tokenParts[1];

        // Verificar token
        jwt.verify(token, JWT_SECRET, (err, decoded) => {
            if (err) {
                if (err.name === 'TokenExpiredError') {
                    return res.status(401).json({
                        success: false,
                        message: 'Token expirado'
                    });
                }
                
                return res.status(403).json({
                    success: false,
                    message: 'Token inválido'
                });
            }

            // Guardar información del usuario en la request
            const payload = decoded as JWTPayload;
            req.userId = payload.userId;
            req.user = { userId: payload.userId };
            
            next();
        });
    } catch (error) {
        console.error('Error en middleware de autenticación:', error);
        return res.status(500).json({
            success: false,
            message: 'Error en autenticación'
        });
    }
};

export default authMiddleware;