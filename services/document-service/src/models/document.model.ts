import mongoose, { Schema, Document as MongooseDocument } from 'mongoose';

export interface IDocument extends MongooseDocument {
    title: string;
    description?: string;
    fileName: string;
    fileSize: number;
    mimeType: string;
    fileUrl: string;
    storageId?: string;
    userId: mongoose.Types.ObjectId;
    folderId?: mongoose.Types.ObjectId;
    tags: string[];
    status: 'active' | 'archived' | 'deleted';
    version: number;
    color?: string;
    isFavorite: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const DocumentSchema: Schema = new Schema(
    {
        title: {
            type: String,
            required: [true, 'El título del documento es obligatorio'],
            trim: true,
            maxlength: [200, 'El título no puede exceder 200 caracteres']
        },
        description: {
            type: String,
            trim: true,
            maxlength: [1000, 'La descripción no puede exceder 1000 caracteres']
        },
        fileName: {
            type: String,
            required: [true, 'El nombre del archivo es obligatorio']
        },
        fileSize: {
            type: Number,
            required: [true, 'El tamaño del archivo es obligatorio'],
            min: [0, 'El tamaño del archivo no puede ser negativo']
        },
        mimeType: {
            type: String,
            required: [true, 'El tipo MIME es obligatorio']
        },
        fileUrl: {
            type: String,
            required: [true, 'La URL del archivo es obligatoria']
        },
        storageId: {
            type: String,
            index: true
        },
        userId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'El ID del usuario es obligatorio'],
            index: true
        },
        folderId: {
            type: Schema.Types.ObjectId,
            ref: 'Folder',
            default: null,
            index: true
        },
        tags: {
            type: [String],
            default: []
        },
        status: {
            type: String,
            enum: ['active', 'archived', 'deleted'],
            default: 'active',
            index: true
        },
        version: {
            type: Number,
            default: 1,
            min: 1
        },
        color: {
            type: String,
            default: null
        },
        isFavorite: {
            type: Boolean,
            default: false,
            index: true
        }
    },
    {
        timestamps: true
    }
);

// Índice compuesto para búsquedas eficientes
DocumentSchema.index({ userId: 1, status: 1, createdAt: -1 });
DocumentSchema.index({ userId: 1, folderId: 1, status: 1 });
DocumentSchema.index({ title: 'text', description: 'text' });

// Exportar interface
export interface Document extends IDocument {}

// Exportar modelo
export default mongoose.model<IDocument>('Document', DocumentSchema);