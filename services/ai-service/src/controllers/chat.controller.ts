import { Request, Response } from 'express';
import aiService from '../services/ai.service';

export const chat = async (req: Request, res: Response) => {
    try {
        const { message, documents } = req.body;

        console.log('🔍 Chat request received:', {
            message,
            documentsReceived: documents?.length || 0,
            documentsArray: Array.isArray(documents),
            firstDoc: documents?.[0]
        });

        if (!message) {
            return res.status(400).json({
                success: false,
                error: 'Message is required'
            });
        }

        const response = await aiService.chat(message, documents || []);

        res.json({
            success: true,
            data: {
                message: response,
                timestamp: new Date().toISOString()
            }
        });
    } catch (error: any) {
        console.error('Chat error:', error);
        res.status(500).json({
            success: false,
            error: error.message || 'Error processing chat'
        });
    }
};

export const clearContext = async (req: Request, res: Response) => {
    try {
        aiService.clearContext();
        
        res.json({
            success: true,
            message: 'Context cleared'
        });
    } catch (error: any) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};
