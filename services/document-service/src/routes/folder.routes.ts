import { Router } from 'express';
import FolderController from '../controllers/folder.controller';

const router = Router();
const folderController = new FolderController();

// Todas las rutas requieren autenticación (middleware aplicado en index.ts)

// Crear carpeta
router.post('/', folderController.createFolder);

// Obtener carpetas (por nivel o todas)
router.get('/', folderController.getFolders);

// Obtener árbol completo de carpetas
router.get('/tree', folderController.getFolderTree);

// Actualizar carpeta
router.put('/:id', folderController.updateFolder);

// Eliminar carpeta
router.delete('/:id', folderController.deleteFolder);

export default router;
