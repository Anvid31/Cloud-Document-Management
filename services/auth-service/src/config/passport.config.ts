import passport from 'passport';
import { Strategy as GoogleStrategy, Profile as GoogleProfile, VerifyCallback } from 'passport-google-oauth20';
import { Strategy as GitHubStrategy } from 'passport-github2';
import UserModel, { IUser } from '../models/user.model';

// Solo configurar Google OAuth si las credenciales están disponibles
const googleClientID = process.env.GOOGLE_CLIENT_ID || '';
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET || '';

if (googleClientID && googleClientSecret) {
    // Configuración de Google OAuth
    const googleStrategy = new GoogleStrategy(
        {
            clientID: googleClientID,
            clientSecret: googleClientSecret,
            callbackURL: process.env.GOOGLE_CALLBACK_URL || 'http://localhost:3000/auth/google/callback'
        },
        async (accessToken: string, refreshToken: string, profile: GoogleProfile, done: VerifyCallback) => {
            try {
                // Buscar si el usuario ya existe con este Google ID
                let user = await UserModel.findOne({ 
                    provider: 'google', 
                    providerId: profile.id 
                });

                if (!user) {
                    // Buscar por email
                    user = await UserModel.findOne({ 
                        email: profile.emails?.[0]?.value 
                    });

                    if (user) {
                        // Usuario existe con email pero no con Google, actualizar
                        user.provider = 'google';
                        user.providerId = profile.id;
                        user.avatar = profile.photos?.[0]?.value;
                        await user.save();
                    } else {
                        // Crear nuevo usuario
                        user = await UserModel.create({
                            username: profile.displayName || profile.emails?.[0]?.value.split('@')[0],
                            email: profile.emails?.[0]?.value,
                            provider: 'google',
                            providerId: profile.id,
                            avatar: profile.photos?.[0]?.value,
                            role: 'user'
                        });
                    }
                }

                done(null, user);
            } catch (error) {
                done(error as Error, undefined);
            }
        }
    );
    
    passport.use(googleStrategy);
    console.log('✅ Google OAuth configurado');
} else {
    console.log('⚠️  Google OAuth no configurado (faltan GOOGLE_CLIENT_ID o GOOGLE_CLIENT_SECRET)');
}

// Solo configurar GitHub OAuth si las credenciales están disponibles
const githubClientID = process.env.GITHUB_CLIENT_ID || '';
const githubClientSecret = process.env.GITHUB_CLIENT_SECRET || '';

if (githubClientID && githubClientSecret) {
    // Configuración de GitHub OAuth
    const githubStrategy = new GitHubStrategy(
        {
            clientID: githubClientID,
            clientSecret: githubClientSecret,
            callbackURL: process.env.GITHUB_CALLBACK_URL || 'http://localhost:3000/auth/github/callback'
        },
        async (accessToken: string, refreshToken: string, profile: any, done: any) => {
            try {
                // Buscar si el usuario ya existe con este GitHub ID
                let user = await UserModel.findOne({ 
                    provider: 'github', 
                    providerId: profile.id 
                });

                if (!user) {
                    // Buscar por email
                    const email = profile.emails?.[0]?.value || `${profile.username}@github.user`;
                    user = await UserModel.findOne({ email });

                    if (user) {
                        // Usuario existe con email pero no con GitHub, actualizar
                        user.provider = 'github';
                        user.providerId = profile.id;
                        user.avatar = profile.photos?.[0]?.value;
                        await user.save();
                    } else {
                        // Crear nuevo usuario
                        user = await UserModel.create({
                            username: profile.username || profile.displayName,
                            email,
                            provider: 'github',
                            providerId: profile.id,
                            avatar: profile.photos?.[0]?.value,
                            role: 'user'
                        });
                    }
                }

                done(null, user);
            } catch (error) {
                done(error, undefined);
            }
        }
    );
    
    passport.use(githubStrategy);
    console.log('✅ GitHub OAuth configurado');
} else {
    console.log('⚠️  GitHub OAuth no configurado (faltan GITHUB_CLIENT_ID o GITHUB_CLIENT_SECRET)');
}

// Serialización (opcional, para sesiones)
passport.serializeUser((user: Express.User, done: (err: any, id?: any) => void) => {
    done(null, user._id);
});

passport.deserializeUser(async (id: string, done: (err: any, user?: Express.User | false | null) => void) => {
    try {
        const user = await UserModel.findById(id);
        done(null, user);
    } catch (error) {
        done(error, null);
    }
});

export default passport;
