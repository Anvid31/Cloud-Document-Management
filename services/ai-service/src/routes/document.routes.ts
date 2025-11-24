import { Router } from 'express';
import * as documentController from '../controllers/document.controller';

const router = Router();

router.post('/search', documentController.searchDocuments);
router.post('/analyze', documentController.analyzeDocuments);
router.post('/summarize', documentController.summarizeDocument);

export default router;
