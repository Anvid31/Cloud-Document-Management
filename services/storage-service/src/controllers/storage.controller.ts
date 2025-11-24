import { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';

const uploadDir = process.env.UPLOAD_DIR || './uploads';

export class StorageController {
    public async upload(req: Request, res: Response) {
        try {
            if (!req.file) {
                return res.status(400).json({
                    success: false,
                    message: 'No se proporcionó ningún archivo'
                });
            }

            const file = req.file;
            const fileUrl = `/files/${file.filename}`;

            res.status(200).json({
                success: true,
                message: 'Archivo subido exitosamente',
                data: {
                    fileName: file.originalname,
                    savedAs: file.filename,
                    fileSize: file.size,
                    mimeType: file.mimetype,
                    fileUrl: fileUrl,
                    storageId: file.filename,
                    path: file.path
                }
            });
        } catch (error: any) {
            console.error('Error al subir archivo:', error);
            res.status(500).json({
                success: false,
                message: 'Error al subir archivo',
                error: error.message
            });
        }
    }

    public async getFile(req: Request, res: Response) {
        try {
            const { id } = req.params;
            
            // El id es el nombre del archivo
            const filePath = path.join(uploadDir, id);

            // Verificar que el archivo existe
            if (!fs.existsSync(filePath)) {
                return res.status(404).json({
                    success: false,
                    message: 'Archivo no encontrado'
                });
            }

            // Obtener información del archivo
            const stats = fs.statSync(filePath);

            // Detectar tipo MIME
            const ext = path.extname(id).toLowerCase();
            const mimeTypes: { [key: string]: string } = {
                '.pdf': 'application/pdf',
                '.doc': 'application/msword',
                '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                '.txt': 'text/plain',
                '.jpg': 'image/jpeg',
                '.jpeg': 'image/jpeg',
                '.png': 'image/png',
                '.gif': 'image/gif'
            };

            const mimeType = mimeTypes[ext] || 'application/octet-stream';

            // Configurar headers
            res.setHeader('Content-Type', mimeType);
            res.setHeader('Content-Length', stats.size);
            res.setHeader('Content-Disposition', `inline; filename="${id}"`);

            // Enviar archivo
            const fileStream = fs.createReadStream(filePath);
            fileStream.pipe(res);

        } catch (error: any) {
            console.error('Error al recuperar archivo:', error);
            res.status(500).json({
                success: false,
                message: 'Error al recuperar archivo',
                error: error.message
            });
        }
    }

    public async deleteFile(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const filePath = path.join(uploadDir, id);

            // Verificar que el archivo existe
            if (!fs.existsSync(filePath)) {
                return res.status(404).json({
                    success: false,
                    message: 'Archivo no encontrado'
                });
            }

            // Eliminar archivo
            fs.unlinkSync(filePath);

            res.status(200).json({
                success: true,
                message: 'Archivo eliminado exitosamente',
                data: { id }
            });
        } catch (error: any) {
            console.error('Error al eliminar archivo:', error);
            res.status(500).json({
                success: false,
                message: 'Error al eliminar archivo',
                error: error.message
            });
        }
    }

    public async getFileInfo(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const filePath = path.join(uploadDir, id);

            if (!fs.existsSync(filePath)) {
                return res.status(404).json({
                    success: false,
                    message: 'Archivo no encontrado'
                });
            }

            const stats = fs.statSync(filePath);
            const ext = path.extname(id).toLowerCase();

            res.status(200).json({
                success: true,
                data: {
                    fileName: id,
                    fileSize: stats.size,
                    extension: ext,
                    createdAt: stats.birthtime,
                    modifiedAt: stats.mtime,
                    path: filePath
                }
            });
        } catch (error: any) {
            console.error('Error al obtener información del archivo:', error);
            res.status(500).json({
                success: false,
                message: 'Error al obtener información del archivo',
                error: error.message
            });
        }
    }

    public async previewFile(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const filePath = path.join(uploadDir, id);

            // Verificar que el archivo existe
            if (!fs.existsSync(filePath)) {
                return res.status(404).json({
                    success: false,
                    message: 'Archivo no encontrado'
                });
            }

            // Obtener información del archivo
            const stats = fs.statSync(filePath);
            const ext = path.extname(id).toLowerCase();

            // Tipos MIME soportados para vista previa
            const mimeTypes: { [key: string]: string } = {
                '.pdf': 'application/pdf',
                '.txt': 'text/plain',
                '.jpg': 'image/jpeg',
                '.jpeg': 'image/jpeg',
                '.png': 'image/png',
                '.gif': 'image/gif',
                '.svg': 'image/svg+xml',
                '.webp': 'image/webp'
            };

            const mimeType = mimeTypes[ext];

            if (!mimeType) {
                return res.status(400).json({
                    success: false,
                    message: 'Este tipo de archivo no soporta vista previa. Tipos soportados: PDF, imágenes, archivos de texto'
                });
            }

            // Configurar headers para vista previa (inline)
            res.setHeader('Content-Type', mimeType);
            res.setHeader('Content-Length', stats.size);
            res.setHeader('Content-Disposition', `inline; filename="${id}"`);
            res.setHeader('Cache-Control', 'public, max-age=3600'); // Cache por 1 hora

            // Enviar archivo
            const fileStream = fs.createReadStream(filePath);
            fileStream.pipe(res);

        } catch (error: any) {
            console.error('Error en vista previa:', error);
            res.status(500).json({
                success: false,
                message: 'Error al generar vista previa',
                error: error.message
            });
        }
    }
}

export default StorageController;