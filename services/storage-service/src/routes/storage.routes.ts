import { Router, Application } from 'express';
import StorageController from '../controllers/storage.controller';
import { upload } from '../config/multer.config';

const router = Router();
const storageController = new StorageController();

export const setStorageRoutes = (app: Application) => {
    // Subir archivo (usa multer middleware)
    router.post('/upload', upload.single('file'), storageController.upload);
    
    // Obtener archivo por ID
    router.get('/files/:id', storageController.getFile);
    
    // Vista previa de archivo
    router.get('/files/:id/preview', storageController.previewFile);
    
    // Obtener información del archivo
    router.get('/files/:id/info', storageController.getFileInfo);
    
    // Eliminar archivo
    router.delete('/files/:id', storageController.deleteFile);
    
    app.use('/', router);
};