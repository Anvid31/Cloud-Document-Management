import { Request, Response } from 'express';
import jwt, { SignOptions } from 'jsonwebtoken';
import UserModel, { IUser } from '../models/user.model';

export class AuthController {
    register = async (req: Request, res: Response) => {
        try {
            const { name, email, password } = req.body;

            // Validar campos requeridos
            if (!email || !password) {
                return res.status(400).json({
                    success: false,
                    message: 'Email y contraseña son obligatorios'
                });
            }

            // Verificar si el usuario ya existe
            const existingUser = await UserModel.findOne({ email });

            if (existingUser) {
                return res.status(409).json({
                    success: false,
                    message: 'El email ya está registrado'
                });
            }

            // Crear nuevo usuario (el password se hasheará automáticamente por el middleware pre-save)
            const newUser = await UserModel.create({
                username: name || email.split('@')[0], // Usar name o email como username
                email,
                password,
                provider: 'local', // Registro local
                role: 'user'
            });

            // Generar token JWT
            const token = this.generateToken(newUser._id.toString());

            res.status(201).json({
                success: true,
                message: 'Usuario registrado exitosamente',
                data: {
                    user: {
                        id: newUser._id,
                        username: newUser.username,
                        email: newUser.email,
                        role: newUser.role,
                        provider: newUser.provider,
                        avatar: newUser.avatar
                    },
                    token
                }
            });
        } catch (error: any) {
            console.error('Error en registro:', error);
            res.status(500).json({
                success: false,
                message: 'Error al registrar usuario',
                error: error.message
            });
        }
    }

    login = async (req: Request, res: Response) => {
        try {
            const { email, password } = req.body;

            // Validar campos requeridos
            if (!email || !password) {
                return res.status(400).json({
                    success: false,
                    message: 'Email y contraseña son obligatorios'
                });
            }

            // Buscar usuario por email (incluir password explícitamente)
            const user = await UserModel.findOne({ email }).select('+password');

            if (!user) {
                return res.status(401).json({
                    success: false,
                    message: 'Credenciales inválidas'
                });
            }

            // Verificar que sea un usuario local
            if (user.provider !== 'local') {
                return res.status(401).json({
                    success: false,
                    message: `Este email está registrado con ${user.provider}. Por favor usa ese método de inicio de sesión.`
                });
            }

            // Verificar contraseña
            const isPasswordValid = await user.comparePassword(password);

            if (!isPasswordValid) {
                return res.status(401).json({
                    success: false,
                    message: 'Credenciales inválidas'
                });
            }

            // Generar token JWT
            const token = this.generateToken(user._id.toString());

            res.status(200).json({
                success: true,
                message: 'Login exitoso',
                data: {
                    user: {
                        id: user._id,
                        username: user.username,
                        email: user.email,
                        role: user.role,
                        provider: user.provider,
                        avatar: user.avatar
                    },
                    token
                }
            });
        } catch (error: any) {
            console.error('Error en login:', error);
            res.status(500).json({
                success: false,
                message: 'Error al iniciar sesión',
                error: error.message
            });
        }
    }

    // OAuth callback handler
    oauthCallback = async (req: Request, res: Response) => {
        try {
            const user = req.user as IUser;

            if (!user) {
                return res.redirect('http://localhost:3004/login?error=oauth_failed');
            }

            // Generar token JWT
            const token = this.generateToken(user._id.toString());

            // Redirigir al frontend con el token
            res.redirect(`http://localhost:3004/oauth-callback?token=${token}`);
        } catch (error: any) {
            console.error('Error en OAuth callback:', error);
            res.redirect('http://localhost:3004/login?error=oauth_error');
        }
    }

    // Obtener datos del usuario autenticado
    me = async (req: Request, res: Response) => {
        try {
            const user = req.user as IUser;

            if (!user) {
                return res.status(401).json({
                    success: false,
                    message: 'Usuario no autenticado'
                });
            }

            res.status(200).json({
                success: true,
                data: {
                    id: user._id,
                    name: user.username,
                    email: user.email,
                    role: user.role,
                    provider: user.provider,
                    avatar: user.avatar
                }
            });
        } catch (error: any) {
            console.error('Error obteniendo usuario:', error);
            res.status(500).json({
                success: false,
                message: 'Error al obtener datos del usuario',
                error: error.message
            });
        }
    }

    // Método privado para generar JWT
    private generateToken = (userId: string): string => {
        const secret = process.env.JWT_SECRET || 'default_secret_change_in_production';

        // Generar token con expiración de 24 horas
        const token = jwt.sign(
            { userId }, 
            secret, 
            { expiresIn: '24h' }
        );
        
        return token;
    }
}

export default AuthController;