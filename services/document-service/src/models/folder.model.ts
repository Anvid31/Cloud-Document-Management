import mongoose, { Document, Schema } from 'mongoose';

export interface IFolder extends Document {
    name: string;
    parentId?: mongoose.Types.ObjectId;
    ownerId: mongoose.Types.ObjectId;
    color?: string;
    createdAt: Date;
    updatedAt: Date;
}

const FolderSchema: Schema = new Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },
        parentId: {
            type: Schema.Types.ObjectId,
            ref: 'Folder',
            default: null
        },
        ownerId: {
            type: Schema.Types.ObjectId,
            required: true
        },
        color: {
            type: String,
            default: '#3b82f6'
        }
    },
    {
        timestamps: true
    }
);

// Índice para búsquedas eficientes
FolderSchema.index({ ownerId: 1, parentId: 1 });

export default mongoose.model<IFolder>('Folder', FolderSchema);
