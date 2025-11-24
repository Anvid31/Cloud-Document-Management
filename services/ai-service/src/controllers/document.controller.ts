import { Request, Response } from 'express';
import aiService from '../services/ai.service';

export const searchDocuments = async (req: Request, res: Response) => {
    try {
        const { query, documents } = req.body;

        if (!query) {
            return res.status(400).json({
                success: false,
                error: 'Query is required'
            });
        }

        const results = await aiService.searchDocuments(query, documents || []);

        res.json({
            success: true,
            data: results
        });
    } catch (error: any) {
        console.error('Search error:', error);
        res.status(500).json({
            success: false,
            error: error.message || 'Error searching documents'
        });
    }
};

export const analyzeDocuments = async (req: Request, res: Response) => {
    try {
        const { documents } = req.body;

        const analysis = await aiService.analyzeDocuments(documents || []);

        res.json({
            success: true,
            data: analysis
        });
    } catch (error: any) {
        console.error('Analysis error:', error);
        res.status(500).json({
            success: false,
            error: error.message || 'Error analyzing documents'
        });
    }
};

export const summarizeDocument = async (req: Request, res: Response) => {
    try {
        const { document } = req.body;

        if (!document) {
            return res.status(400).json({
                success: false,
                error: 'Document is required'
            });
        }

        const summary = await aiService.summarizeDocument(document);

        res.json({
            success: true,
            data: {
                summary,
                document: document.fileName
            }
        });
    } catch (error: any) {
        console.error('Summarize error:', error);
        res.status(500).json({
            success: false,
            error: error.message || 'Error summarizing document'
        });
    }
};
