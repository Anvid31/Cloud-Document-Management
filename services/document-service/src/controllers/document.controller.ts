import { Request, Response } from 'express';
import DocumentModel from '../models/document.model';
import SharedLinkModel from '../models/shared-link.model';
import mongoose from 'mongoose';
import crypto from 'crypto';

// Extender Request para incluir userId
declare global {
    namespace Express {
        interface Request {
            userId?: string;
        }
    }
}

export class DocumentController {
    async upload(req: Request, res: Response) {
        try {
            const { title, description, fileName, fileSize, mimeType, fileUrl, storageId, tags, folderId } = req.body;
            const userId = req.userId;

            // Validar campos requeridos
            if (!title || !fileName || !fileSize || !mimeType || !fileUrl) {
                return res.status(400).json({
                    success: false,
                    message: 'Campos requeridos: title, fileName, fileSize, mimeType, fileUrl'
                });
            }

            if (!userId) {
                return res.status(401).json({
                    success: false,
                    message: 'Usuario no autenticado'
                });
            }

            // Crear documento
            const document = await DocumentModel.create({
                title,
                description,
                fileName,
                fileSize,
                mimeType,
                fileUrl,
                storageId,
                userId: new mongoose.Types.ObjectId(userId),
                folderId: folderId || null,
                tags: tags || [],
                status: 'active',
                version: 1
            });

            res.status(201).json({
                success: true,
                message: 'Documento creado exitosamente',
                data: document
            });
        } catch (error: any) {
            console.error('Error al cargar documento:', error);
            res.status(500).json({
                success: false,
                message: 'Error al cargar documento',
                error: error.message
            });
        }
    }

    async getDocument(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const userId = req.userId;

            if (!mongoose.Types.ObjectId.isValid(id)) {
                return res.status(400).json({
                    success: false,
                    message: 'ID de documento inválido'
                });
            }

            const document = await DocumentModel.findOne({
                _id: id,
                userId: userId,
                status: { $ne: 'deleted' }
            });

            if (!document) {
                return res.status(404).json({
                    success: false,
                    message: 'Documento no encontrado'
                });
            }

            res.status(200).json({
                success: true,
                data: document
            });
        } catch (error: any) {
            console.error('Error al recuperar documento:', error);
            res.status(500).json({
                success: false,
                message: 'Error al recuperar documento',
                error: error.message
            });
        }
    }

    async getAllDocuments(req: Request, res: Response) {
        try {
            const userId = req.userId;
            const { status, tags, search, page = 1, limit = 10, folderId } = req.query;

            if (!userId) {
                return res.status(401).json({
                    success: false,
                    message: 'Usuario no autenticado'
                });
            }

            // Construir filtros
            const filter: any = {
                userId: userId,
                status: status || { $ne: 'deleted' }
            };

            // Filtrar por carpeta
            if (folderId !== undefined) {
                filter.folderId = folderId === 'root' || folderId === 'null' ? null : folderId;
            }

            if (tags) {
                filter.tags = { $in: (tags as string).split(',') };
            }

            if (search) {
                filter.$text = { $search: search as string };
            }

            // Paginación
            const pageNum = parseInt(page as string);
            const limitNum = parseInt(limit as string);
            const skip = (pageNum - 1) * limitNum;

            const [documents, total] = await Promise.all([
                DocumentModel.find(filter)
                    .sort({ createdAt: -1 })
                    .skip(skip)
                    .limit(limitNum),
                DocumentModel.countDocuments(filter)
            ]);

            res.status(200).json({
                success: true,
                data: {
                    documents,
                    pagination: {
                        page: pageNum,
                        limit: limitNum,
                        total,
                        totalPages: Math.ceil(total / limitNum)
                    }
                }
            });
        } catch (error: any) {
            console.error('Error al obtener documentos:', error);
            res.status(500).json({
                success: false,
                message: 'Error al obtener documentos',
                error: error.message
            });
        }
    }

    async updateDocument(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const userId = req.userId;
            const updates = req.body;

            if (!mongoose.Types.ObjectId.isValid(id)) {
                return res.status(400).json({
                    success: false,
                    message: 'ID de documento inválido'
                });
            }

            // No permitir actualizar ciertos campos
            delete updates.userId;
            delete updates.createdAt;
            delete updates._id;

            const document = await DocumentModel.findOneAndUpdate(
                { _id: id, userId: userId, status: { $ne: 'deleted' } },
                { $set: updates },
                { new: true, runValidators: true }
            );

            if (!document) {
                return res.status(404).json({
                    success: false,
                    message: 'Documento no encontrado'
                });
            }

            res.status(200).json({
                success: true,
                message: 'Documento actualizado exitosamente',
                data: document
            });
        } catch (error: any) {
            console.error('Error al actualizar documento:', error);
            res.status(500).json({
                success: false,
                message: 'Error al actualizar documento',
                error: error.message
            });
        }
    }

    async deleteDocument(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const userId = req.userId;

            if (!mongoose.Types.ObjectId.isValid(id)) {
                return res.status(400).json({
                    success: false,
                    message: 'ID de documento inválido'
                });
            }

            const document = await DocumentModel.findOneAndUpdate(
                { _id: id, userId: userId, status: { $ne: 'deleted' } },
                { $set: { status: 'deleted' } },
                { new: true }
            );

            if (!document) {
                return res.status(404).json({
                    success: false,
                    message: 'Documento no encontrado'
                });
            }

            res.status(200).json({
                success: true,
                message: 'Documento eliminado exitosamente',
                data: document
            });
        } catch (error: any) {
            console.error('Error al eliminar documento:', error);
            res.status(500).json({
                success: false,
                message: 'Error al eliminar documento',
                error: error.message
            });
        }
    }

    async getStats(req: Request, res: Response) {
        try {
            const userId = req.userId;

            if (!userId) {
                return res.status(401).json({
                    success: false,
                    message: 'Usuario no autenticado'
                });
            }

            // Obtener estadísticas
            const [totalDocs, activeDocs, archivedDocs, totalSize] = await Promise.all([
                DocumentModel.countDocuments({ userId, status: { $ne: 'deleted' } }),
                DocumentModel.countDocuments({ userId, status: 'active' }),
                DocumentModel.countDocuments({ userId, status: 'archived' }),
                DocumentModel.aggregate([
                    { $match: { userId: new mongoose.Types.ObjectId(userId), status: { $ne: 'deleted' } } },
                    { $group: { _id: null, total: { $sum: '$fileSize' } } }
                ])
            ]);

            const pendingDocs = totalDocs - activeDocs - archivedDocs;
            const storage = totalSize.length > 0 ? totalSize[0].total : 0;

            res.status(200).json({
                success: true,
                data: {
                    totalDocuments: totalDocs,
                    activeDocuments: activeDocs,
                    pendingDocuments: pendingDocs,
                    archivedDocuments: archivedDocs,
                    totalStorage: storage
                }
            });
        } catch (error: any) {
            console.error('Error al obtener estadísticas:', error);
            res.status(500).json({
                success: false,
                message: 'Error al obtener estadísticas',
                error: error.message
            });
        }
    }

    async moveToFolder(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const { folderId } = req.body;
            const userId = req.userId;

            if (!mongoose.Types.ObjectId.isValid(id)) {
                return res.status(400).json({
                    success: false,
                    message: 'ID de documento inválido'
                });
            }

            const document = await DocumentModel.findOneAndUpdate(
                { _id: id, userId: userId, status: { $ne: 'deleted' } },
                { $set: { folderId: folderId || null } },
                { new: true, runValidators: true }
            );

            if (!document) {
                return res.status(404).json({
                    success: false,
                    message: 'Documento no encontrado'
                });
            }

            res.status(200).json({
                success: true,
                message: 'Documento movido exitosamente',
                data: document
            });
        } catch (error: any) {
            console.error('Error al mover documento:', error);
            res.status(500).json({
                success: false,
                message: 'Error al mover documento',
                error: error.message
            });
        }
    }

    async renameDocument(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const { title } = req.body;
            const userId = req.userId;

            if (!mongoose.Types.ObjectId.isValid(id)) {
                return res.status(400).json({
                    success: false,
                    message: 'ID de documento inválido'
                });
            }

            if (!title || title.trim().length === 0) {
                return res.status(400).json({
                    success: false,
                    message: 'El título es requerido'
                });
            }

            const document = await DocumentModel.findOneAndUpdate(
                { _id: id, userId: userId, status: { $ne: 'deleted' } },
                { $set: { title: title.trim() } },
                { new: true, runValidators: true }
            );

            if (!document) {
                return res.status(404).json({
                    success: false,
                    message: 'Documento no encontrado'
                });
            }

            res.status(200).json({
                success: true,
                message: 'Documento renombrado exitosamente',
                data: document
            });
        } catch (error: any) {
            console.error('Error al renombrar documento:', error);
            res.status(500).json({
                success: false,
                message: 'Error al renombrar documento',
                error: error.message
            });
        }
    }

    async setColor(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const { color } = req.body;
            const userId = req.userId;

            if (!mongoose.Types.ObjectId.isValid(id)) {
                return res.status(400).json({
                    success: false,
                    message: 'ID de documento inválido'
                });
            }

            const document = await DocumentModel.findOneAndUpdate(
                { _id: id, userId: userId, status: { $ne: 'deleted' } },
                { $set: { color: color || null } },
                { new: true, runValidators: true }
            );

            if (!document) {
                return res.status(404).json({
                    success: false,
                    message: 'Documento no encontrado'
                });
            }

            res.status(200).json({
                success: true,
                message: 'Color actualizado exitosamente',
                data: document
            });
        } catch (error: any) {
            console.error('Error al actualizar color:', error);
            res.status(500).json({
                success: false,
                message: 'Error al actualizar color',
                error: error.message
            });
        }
    }

    async toggleFavorite(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const userId = req.userId;

            if (!mongoose.Types.ObjectId.isValid(id)) {
                return res.status(400).json({
                    success: false,
                    message: 'ID de documento inválido'
                });
            }

            const document = await DocumentModel.findOne({
                _id: id,
                userId: userId,
                status: { $ne: 'deleted' }
            });

            if (!document) {
                return res.status(404).json({
                    success: false,
                    message: 'Documento no encontrado'
                });
            }

            document.isFavorite = !document.isFavorite;
            await document.save();

            res.status(200).json({
                success: true,
                message: document.isFavorite ? 'Documento marcado como favorito' : 'Documento desmarcado como favorito',
                data: document
            });
        } catch (error: any) {
            console.error('Error al actualizar favorito:', error);
            res.status(500).json({
                success: false,
                message: 'Error al actualizar favorito',
                error: error.message
            });
        }
    }

    // Operaciones masivas
    async bulkMove(req: Request, res: Response) {
        try {
            const { documentIds, folderId } = req.body;
            const userId = req.userId;

            if (!Array.isArray(documentIds) || documentIds.length === 0) {
                return res.status(400).json({
                    success: false,
                    message: 'Se requiere un array de IDs de documentos'
                });
            }

            // Validar que todos los IDs sean válidos
            const invalidIds = documentIds.filter(id => !mongoose.Types.ObjectId.isValid(id));
            if (invalidIds.length > 0) {
                return res.status(400).json({
                    success: false,
                    message: 'Algunos IDs de documentos son inválidos'
                });
            }

            const result = await DocumentModel.updateMany(
                {
                    _id: { $in: documentIds },
                    userId: userId,
                    status: { $ne: 'deleted' }
                },
                {
                    $set: { folderId: folderId || null }
                }
            );

            res.status(200).json({
                success: true,
                message: `${result.nModified} documentos movidos exitosamente`,
                data: { modified: result.nModified }
            });
        } catch (error: any) {
            console.error('Error en operación masiva de mover:', error);
            res.status(500).json({
                success: false,
                message: 'Error en operación masiva',
                error: error.message
            });
        }
    }

    async bulkSetColor(req: Request, res: Response) {
        try {
            const { documentIds, color } = req.body;
            const userId = req.userId;

            if (!Array.isArray(documentIds) || documentIds.length === 0) {
                return res.status(400).json({
                    success: false,
                    message: 'Se requiere un array de IDs de documentos'
                });
            }

            const result = await DocumentModel.updateMany(
                {
                    _id: { $in: documentIds },
                    userId: userId,
                    status: { $ne: 'deleted' }
                },
                {
                    $set: { color: color || null }
                }
            );

            res.status(200).json({
                success: true,
                message: `Color aplicado a ${result.nModified} documentos`,
                data: { modified: result.nModified }
            });
        } catch (error: any) {
            console.error('Error en operación masiva de color:', error);
            res.status(500).json({
                success: false,
                message: 'Error en operación masiva',
                error: error.message
            });
        }
    }

    async bulkDelete(req: Request, res: Response) {
        try {
            const { documentIds } = req.body;
            const userId = req.userId;

            if (!Array.isArray(documentIds) || documentIds.length === 0) {
                return res.status(400).json({
                    success: false,
                    message: 'Se requiere un array de IDs de documentos'
                });
            }

            const result = await DocumentModel.updateMany(
                {
                    _id: { $in: documentIds },
                    userId: userId,
                    status: { $ne: 'deleted' }
                },
                {
                    $set: { status: 'deleted' }
                }
            );

            res.status(200).json({
                success: true,
                message: `${result.nModified} documentos eliminados`,
                data: { modified: result.nModified }
            });
        } catch (error: any) {
            console.error('Error en operación masiva de eliminar:', error);
            res.status(500).json({
                success: false,
                message: 'Error en operación masiva',
                error: error.message
            });
        }
    }

    // Smart Links
    async createSharedLink(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const { expiresInHours, maxDownloads, canDownload, password } = req.body;
            const userId = req.userId;

            if (!mongoose.Types.ObjectId.isValid(id)) {
                return res.status(400).json({
                    success: false,
                    message: 'ID de documento inválido'
                });
            }

            const document = await DocumentModel.findOne({
                _id: id,
                userId: userId,
                status: 'active'
            });

            if (!document) {
                return res.status(404).json({
                    success: false,
                    message: 'Documento no encontrado'
                });
            }

            // Generar token único
            const token = crypto.randomBytes(32).toString('hex');

            // Calcular fecha de expiración
            let expiresAt = null;
            if (expiresInHours && expiresInHours > 0) {
                expiresAt = new Date();
                expiresAt.setHours(expiresAt.getHours() + expiresInHours);
            }

            const sharedLink = await SharedLinkModel.create({
                documentId: id,
                userId: userId,
                token,
                expiresAt,
                maxDownloads: maxDownloads || null,
                downloadCount: 0,
                permissions: {
                    canView: true,
                    canDownload: canDownload !== false
                },
                password: password || null,
                isActive: true
            });

            res.status(201).json({
                success: true,
                message: 'Enlace compartido creado exitosamente',
                data: {
                    token,
                    url: `${process.env.WEB_CLIENT_URL || 'http://localhost:3004'}/shared/${token}`,
                    expiresAt,
                    maxDownloads,
                    permissions: sharedLink.permissions
                }
            });
        } catch (error: any) {
            console.error('Error al crear enlace compartido:', error);
            res.status(500).json({
                success: false,
                message: 'Error al crear enlace compartido',
                error: error.message
            });
        }
    }

    async getSharedLinks(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const userId = req.userId;

            if (!mongoose.Types.ObjectId.isValid(id)) {
                return res.status(400).json({
                    success: false,
                    message: 'ID de documento inválido'
                });
            }

            const links = await SharedLinkModel.find({
                documentId: id,
                userId: userId,
                isActive: true
            }).select('-password');

            res.status(200).json({
                success: true,
                data: links
            });
        } catch (error: any) {
            console.error('Error al obtener enlaces:', error);
            res.status(500).json({
                success: false,
                message: 'Error al obtener enlaces',
                error: error.message
            });
        }
    }

    async revokeSharedLink(req: Request, res: Response) {
        try {
            const { linkId } = req.params;
            const userId = req.userId;

            if (!mongoose.Types.ObjectId.isValid(linkId)) {
                return res.status(400).json({
                    success: false,
                    message: 'ID de enlace inválido'
                });
            }

            const link = await SharedLinkModel.findOneAndUpdate(
                {
                    _id: linkId,
                    userId: userId
                },
                {
                    $set: { isActive: false }
                },
                { new: true }
            );

            if (!link) {
                return res.status(404).json({
                    success: false,
                    message: 'Enlace no encontrado'
                });
            }

            res.status(200).json({
                success: true,
                message: 'Enlace revocado exitosamente'
            });
        } catch (error: any) {
            console.error('Error al revocar enlace:', error);
            res.status(500).json({
                success: false,
                message: 'Error al revocar enlace',
                error: error.message
            });
        }
    }

    async accessSharedLink(req: Request, res: Response) {
        try {
            const { token } = req.params;
            const { password } = req.body;

            const link = await SharedLinkModel.findOne({
                token,
                isActive: true
            }).populate('documentId');

            if (!link) {
                return res.status(404).json({
                    success: false,
                    message: 'Enlace no encontrado o inactivo'
                });
            }

            // Validar expiración
            if (link.expiresAt && new Date() > link.expiresAt) {
                link.isActive = false;
                await link.save();
                return res.status(410).json({
                    success: false,
                    message: 'Enlace expirado'
                });
            }

            // Validar máximo de descargas
            if (link.maxDownloads && link.downloadCount >= link.maxDownloads) {
                link.isActive = false;
                await link.save();
                return res.status(410).json({
                    success: false,
                    message: 'Límite de descargas alcanzado'
                });
            }

            // Validar contraseña
            if (link.password && link.password !== password) {
                return res.status(401).json({
                    success: false,
                    message: 'Contraseña incorrecta'
                });
            }

            // Incrementar contador de descargas si se permite descargar
            if (link.permissions.canDownload) {
                link.downloadCount += 1;
                await link.save();
            }

            res.status(200).json({
                success: true,
                data: {
                    document: link.documentId,
                    permissions: link.permissions
                }
            });
        } catch (error: any) {
            console.error('Error al acceder enlace compartido:', error);
            res.status(500).json({
                success: false,
                message: 'Error al acceder enlace compartido',
                error: error.message
            });
        }
    }
}

export default DocumentController;