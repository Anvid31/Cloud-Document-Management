import { Router, Application } from 'express';
import DocumentController from '../controllers/document.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();
const documentController = new DocumentController();

export const setDocumentRoutes = (app: Application) => {
    // Aplicar middleware de autenticación a todas las rutas
    router.use(authMiddleware);
    
    // Obtener estadísticas
    router.get('/stats', documentController.getStats);
    
    // Crear documento
    router.post('/', documentController.upload);
    
    // Obtener todos los documentos
    router.get('/', documentController.getAllDocuments);
    
    // Obtener documento por ID
    router.get('/:id', documentController.getDocument);
    
    // Actualizar documento
    router.put('/:id', documentController.updateDocument);
    
    // Eliminar documento (soft delete)
    router.delete('/:id', documentController.deleteDocument);
    
    // Mover documento a carpeta
    router.put('/:id/move', documentController.moveToFolder);
    
    // Renombrar documento
    router.put('/:id/rename', documentController.renameDocument);
    
    // Cambiar color del documento
    router.put('/:id/color', documentController.setColor);
    
    // Marcar/desmarcar como favorito
    router.put('/:id/favorite', documentController.toggleFavorite);
    
    // Operaciones masivas
    router.post('/bulk/move', documentController.bulkMove);
    router.post('/bulk/color', documentController.bulkSetColor);
    router.post('/bulk/delete', documentController.bulkDelete);
    
    // Smart Links
    router.post('/:id/share', documentController.createSharedLink);
    router.get('/:id/links', documentController.getSharedLinks);
    router.delete('/links/:linkId', documentController.revokeSharedLink);
    router.post('/shared/:token/access', documentController.accessSharedLink);
    
    app.use('/', router);
};