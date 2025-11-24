import mongoose, { Schema, Document } from 'mongoose';
import bcrypt from 'bcryptjs';

export interface IUser extends Document {
    username: string;
    email: string;
    password?: string; // Opcional para OAuth users
    role: 'user' | 'admin';
    provider?: 'local' | 'google' | 'github'; // Proveedor de autenticación
    providerId?: string; // ID del proveedor externo
    avatar?: string; // URL del avatar
    createdAt: Date;
    updatedAt: Date;
    comparePassword(candidatePassword: string): Promise<boolean>;
}

const UserSchema: Schema = new Schema(
    {
        username: {
            type: String,
            required: [true, 'El nombre de usuario es obligatorio'],
            unique: true,
            trim: true,
            minlength: [3, 'El nombre de usuario debe tener al menos 3 caracteres'],
            maxlength: [50, 'El nombre de usuario no puede exceder 50 caracteres']
        },
        email: {
            type: String,
            required: [true, 'El email es obligatorio'],
            unique: true,
            lowercase: true,
            trim: true,
            match: [/^\S+@\S+\.\S+$/, 'Por favor ingrese un email válido']
        },
        password: {
            type: String,
            required: function(this: IUser) {
                return this.provider === 'local'; // Solo obligatorio para usuarios locales
            },
            minlength: [6, 'La contraseña debe tener al menos 6 caracteres'],
            select: false // No incluir password por defecto en las consultas
        },
        role: {
            type: String,
            enum: ['user', 'admin'],
            default: 'user'
        },
        provider: {
            type: String,
            enum: ['local', 'google', 'github'],
            default: 'local'
        },
        providerId: {
            type: String,
            sparse: true // Permite múltiples documentos con null
        },
        avatar: {
            type: String
        }
    },
    {
        timestamps: true // Crea automáticamente createdAt y updatedAt
    }
);

// Middleware para hashear contraseña antes de guardar
UserSchema.pre<IUser>('save', async function (next) {
    // Solo hashear si la contraseña fue modificada y existe
    if (!this.isModified('password') || !this.password) {
        return next();
    }

    try {
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, salt);
        next();
    } catch (error: any) {
        next(error);
    }
});

// Método para comparar contraseñas
UserSchema.methods.comparePassword = async function (
    candidatePassword: string
): Promise<boolean> {
    try {
        const user = this as IUser;
        if (!user.password) {
            return false;
        }
        return await bcrypt.compare(candidatePassword, user.password);
    } catch (error) {
        throw error;
    }
};

// Exportar interface para TypeScript
export interface User extends IUser {}

// Exportar modelo
export default mongoose.model<IUser>('User', UserSchema);