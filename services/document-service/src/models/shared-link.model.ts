import mongoose, { Schema, Document as MongooseDocument } from 'mongoose';

export interface ISharedLink extends MongooseDocument {
    documentId: mongoose.Types.ObjectId;
    userId: mongoose.Types.ObjectId;
    token: string;
    expiresAt?: Date;
    maxDownloads?: number;
    downloadCount: number;
    permissions: {
        canView: boolean;
        canDownload: boolean;
    };
    password?: string;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const SharedLinkSchema: Schema = new Schema(
    {
        documentId: {
            type: Schema.Types.ObjectId,
            ref: 'Document',
            required: true,
            index: true
        },
        userId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            index: true
        },
        token: {
            type: String,
            required: true,
            unique: true,
            index: true
        },
        expiresAt: {
            type: Date,
            default: null,
            index: true
        },
        maxDownloads: {
            type: Number,
            default: null
        },
        downloadCount: {
            type: Number,
            default: 0,
            min: 0
        },
        permissions: {
            canView: {
                type: Boolean,
                default: true
            },
            canDownload: {
                type: Boolean,
                default: true
            }
        },
        password: {
            type: String,
            default: null
        },
        isActive: {
            type: Boolean,
            default: true,
            index: true
        }
    },
    {
        timestamps: true
    }
);

// Índice compuesto
SharedLinkSchema.index({ token: 1, isActive: 1 });
SharedLinkSchema.index({ documentId: 1, userId: 1 });

export interface SharedLink extends ISharedLink {}

export default mongoose.model<ISharedLink>('SharedLink', SharedLinkSchema);
