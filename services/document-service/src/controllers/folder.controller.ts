import { Request, Response } from 'express';
import FolderModel from '../models/folder.model';
import DocumentModel from '../models/document.model';

export class FolderController {
    // Crear carpeta
    createFolder = async (req: Request, res: Response) => {
        try {
            const { name, parentId, color } = req.body;
            const userId = (req as any).userId;

            if (!name) {
                return res.status(400).json({
                    success: false,
                    message: 'El nombre de la carpeta es obligatorio'
                });
            }

            // Verificar que la carpeta padre existe si se proporciona
            if (parentId) {
                const parentFolder = await FolderModel.findOne({
                    _id: parentId,
                    ownerId: userId
                });

                if (!parentFolder) {
                    return res.status(404).json({
                        success: false,
                        message: 'Carpeta padre no encontrada'
                    });
                }
            }

            const folder = await FolderModel.create({
                name,
                parentId: parentId || null,
                ownerId: userId,
                color: color || '#3b82f6'
            });

            res.status(201).json({
                success: true,
                message: 'Carpeta creada exitosamente',
                data: folder
            });
        } catch (error: any) {
            console.error('Error creando carpeta:', error);
            res.status(500).json({
                success: false,
                message: 'Error al crear carpeta',
                error: error.message
            });
        }
    };

    // Listar carpetas
    getFolders = async (req: Request, res: Response) => {
        try {
            const userId = (req as any).userId;
            const { parentId } = req.query;

            const query: any = { ownerId: userId };
            
            if (parentId === 'root' || !parentId) {
                query.parentId = null;
            } else if (parentId) {
                query.parentId = parentId;
            }

            const folders = await FolderModel.find(query).sort({ name: 1 });

            res.status(200).json({
                success: true,
                data: folders
            });
        } catch (error: any) {
            console.error('Error obteniendo carpetas:', error);
            res.status(500).json({
                success: false,
                message: 'Error al obtener carpetas',
                error: error.message
            });
        }
    };

    // Obtener estructura completa de carpetas
    getFolderTree = async (req: Request, res: Response) => {
        try {
            const userId = (req as any).userId;

            const folders = await FolderModel.find({ ownerId: userId }).sort({ name: 1 });

            // Construir árbol jerárquico
            const buildTree = (parentId: any = null): any[] => {
                return folders
                    .filter(folder => 
                        (parentId === null && !folder.parentId) || 
                        (folder.parentId && folder.parentId.toString() === parentId)
                    )
                    .map(folder => ({
                        ...folder.toObject(),
                        children: buildTree(folder._id.toString())
                    }));
            };

            const tree = buildTree();

            res.status(200).json({
                success: true,
                data: tree
            });
        } catch (error: any) {
            console.error('Error obteniendo árbol de carpetas:', error);
            res.status(500).json({
                success: false,
                message: 'Error al obtener árbol de carpetas',
                error: error.message
            });
        }
    };

    // Actualizar carpeta
    updateFolder = async (req: Request, res: Response) => {
        try {
            const { id } = req.params;
            const { name, color, parentId } = req.body;
            const userId = (req as any).userId;

            const folder = await FolderModel.findOne({
                _id: id,
                ownerId: userId
            });

            if (!folder) {
                return res.status(404).json({
                    success: false,
                    message: 'Carpeta no encontrada'
                });
            }

            // Verificar que no se esté moviendo a una subcarpeta de sí misma
            if (parentId && parentId !== 'root') {
                let currentParent = parentId;
                while (currentParent) {
                    if (currentParent === id) {
                        return res.status(400).json({
                            success: false,
                            message: 'No se puede mover una carpeta a una subcarpeta de sí misma'
                        });
                    }
                    const parent = await FolderModel.findById(currentParent);
                    currentParent = parent?.parentId?.toString();
                }
            }

            if (name !== undefined) folder.name = name;
            if (color !== undefined) folder.color = color;
            if (parentId !== undefined) {
                folder.parentId = parentId === 'root' ? null : parentId;
            }

            await folder.save();

            res.status(200).json({
                success: true,
                message: 'Carpeta actualizada exitosamente',
                data: folder
            });
        } catch (error: any) {
            console.error('Error actualizando carpeta:', error);
            res.status(500).json({
                success: false,
                message: 'Error al actualizar carpeta',
                error: error.message
            });
        }
    };

    // Eliminar carpeta
    deleteFolder = async (req: Request, res: Response) => {
        try {
            const { id } = req.params;
            const userId = (req as any).userId;
            const { moveDocumentsTo } = req.query;

            const folder = await FolderModel.findOne({
                _id: id,
                ownerId: userId
            });

            if (!folder) {
                return res.status(404).json({
                    success: false,
                    message: 'Carpeta no encontrada'
                });
            }

            // Verificar si hay subcarpetas
            const subfolders = await FolderModel.countDocuments({
                parentId: id,
                ownerId: userId
            });

            if (subfolders > 0) {
                return res.status(400).json({
                    success: false,
                    message: 'No se puede eliminar una carpeta que contiene subcarpetas. Elimina primero las subcarpetas.'
                });
            }

            // Manejar documentos en la carpeta
            if (moveDocumentsTo) {
                // Mover documentos a otra carpeta
                const targetFolderId: any = moveDocumentsTo === 'root' ? null : moveDocumentsTo;
                await DocumentModel.updateMany(
                    { folderId: id, userId },
                    { $set: { folderId: targetFolderId } }
                );
            } else {
                // Verificar si hay documentos
                const documentsCount = await DocumentModel.countDocuments({
                    folderId: id,
                    userId,
                    status: { $ne: 'deleted' }
                });

                if (documentsCount > 0) {
                    return res.status(400).json({
                        success: false,
                        message: 'La carpeta contiene documentos. Muévelos primero o usa el parámetro moveDocumentsTo.'
                    });
                }
            }

            await FolderModel.deleteOne({ _id: id });

            res.status(200).json({
                success: true,
                message: 'Carpeta eliminada exitosamente'
            });
        } catch (error: any) {
            console.error('Error eliminando carpeta:', error);
            res.status(500).json({
                success: false,
                message: 'Error al eliminar carpeta',
                error: error.message
            });
        }
    };
}

export default FolderController;
