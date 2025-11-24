import { ChatOllama } from "@langchain/community/chat_models/ollama";
import { PromptTemplate } from "@langchain/core/prompts";
import { StringOutputParser } from "@langchain/core/output_parsers";
import { RunnableSequence } from "@langchain/core/runnables";

interface Document {
    _id: string;
    title: string;
    fileName: string;
    fileSize: number;
    mimeType: string;
    createdAt: string;
    updatedAt: string;
}

interface ChatMessage {
    role: 'user' | 'assistant' | 'system';
    content: string;
}

class AIService {
    private model: ChatOllama;
    private contextWindow: ChatMessage[] = [];

    constructor() {
        const ollamaBaseUrl = process.env.OLLAMA_BASE_URL || 'http://ollama:11434';
        
        this.model = new ChatOllama({
            baseUrl: ollamaBaseUrl,
            model: "llama3.2:1b", // Modelo pequeño y rápido (1B parámetros)
            temperature: 0.7,
        });

        console.log(`✅ AI Service initialized with Ollama at ${ollamaBaseUrl}`);
    }

    async chat(message: string, documents: Document[]): Promise<string> {
        try {
            console.log('📄 AI Service - Documents received:', {
                count: documents?.length || 0,
                isArray: Array.isArray(documents),
                sample: documents?.[0]
            });

            // Crear contexto de documentos
            const docContext = this.buildDocumentContext(documents);
            console.log('📋 Document Context:', docContext.substring(0, 200));

            // Agregar mensaje del usuario al contexto
            this.contextWindow.push({ role: 'user', content: message });
            
            // Mantener solo últimos 10 mensajes
            if (this.contextWindow.length > 10) {
                this.contextWindow = this.contextWindow.slice(-10);
            }

            // Crear prompt con contexto
            const prompt = PromptTemplate.fromTemplate(`
Eres un asistente AI especializado en gestión documental. Tu nombre es "DocuBot".

INFORMACIÓN DE DOCUMENTOS DEL USUARIO:
{documentContext}

CONVERSACIÓN PREVIA:
{chatHistory}

INSTRUCCIONES IMPORTANTES:
- Responde en español de forma clara y concisa
- USA SIEMPRE la información de documentos proporcionada arriba para responder
- Si preguntan "cuánto almacenamiento", "cuánto espacio", o similar, usa el dato "Almacenamiento usado" de arriba
- Si preguntan por cantidad de documentos, usa "Total de documentos" de arriba
- Si preguntan por documentos recientes, usa la lista "DOCUMENTOS RECIENTES" de arriba
- Si preguntan por tipos de archivos, usa "TIPOS DE ARCHIVO" de arriba
- Si la información NO está disponible en el contexto, dilo claramente
- Sé amigable, profesional y directo
- Responde en máximo 3-4 líneas para preguntas simples
- Usa emojis relevantes para hacer la respuesta más visual

PREGUNTA DEL USUARIO: {question}

RESPUESTA (basada en la información de arriba):
            `);

            const chain = RunnableSequence.from([
                prompt,
                this.model,
                new StringOutputParser(),
            ]);

            const response = await chain.invoke({
                documentContext: docContext,
                chatHistory: this.formatChatHistory(),
                question: message,
            });

            // Agregar respuesta al contexto
            this.contextWindow.push({ role: 'assistant', content: response });

            return response;
        } catch (error) {
            console.error('Error in AI chat:', error);
            throw new Error('Error procesando mensaje con IA');
        }
    }

    async searchDocuments(query: string, documents: Document[]): Promise<Document[]> {
        try {
            console.log('🔍 Searching documents:', { query, documentCount: documents.length });
            
            // Si no hay query, devolver todos los documentos (ordenados por fecha)
            if (!query || query.trim() === '') {
                console.log('📋 No query provided, returning all documents');
                return documents
                    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                    .slice(0, 20); // Límite de 20 documentos
            }
            
            // Búsqueda semántica simple (sin embeddings por ahora)
            const queryLower = query.toLowerCase().trim();
            
            const scored = documents.map(doc => {
                const titleMatch = doc.title?.toLowerCase().includes(queryLower) ? 10 : 0;
                const fileNameMatch = doc.fileName.toLowerCase().includes(queryLower) ? 5 : 0;
                
                // Búsqueda por palabras clave
                const keywords = queryLower.split(' ').filter(k => k.length > 0);
                const keywordMatches = keywords.reduce((score, keyword) => {
                    if (doc.title?.toLowerCase().includes(keyword)) score += 2;
                    if (doc.fileName.toLowerCase().includes(keyword)) score += 1;
                    return score;
                }, 0);

                return {
                    document: doc,
                    score: titleMatch + fileNameMatch + keywordMatches
                };
            });

            // Ordenar por relevancia
            const results = scored
                .filter(item => item.score > 0)
                .sort((a, b) => b.score - a.score)
                .slice(0, 10)
                .map(item => item.document);
            
            console.log('✅ Search results:', results.length);
            return results;
        } catch (error) {
            console.error('Error searching documents:', error);
            throw new Error('Error buscando documentos');
        }
    }

    async analyzeDocuments(documents: Document[]): Promise<any> {
        try {
            const analysis = {
                totalDocuments: documents.length,
                totalSize: documents.reduce((sum, doc) => sum + doc.fileSize, 0),
                typeDistribution: this.getTypeDistribution(documents),
                sizeDistribution: this.getSizeDistribution(documents),
                recentActivity: this.getRecentActivity(documents),
                suggestions: await this.generateSuggestions(documents)
            };

            return analysis;
        } catch (error) {
            console.error('Error analyzing documents:', error);
            throw new Error('Error analizando documentos');
        }
    }

    async summarizeDocument(document: Document): Promise<string> {
        try {
            const prompt = `Resume la información de este documento:
Nombre: ${document.fileName}
Título: ${document.title || 'Sin título'}
Tipo: ${document.mimeType}
Tamaño: ${this.formatFileSize(document.fileSize)}
Creado: ${new Date(document.createdAt).toLocaleDateString('es-ES')}

Proporciona un resumen breve y útil en 2-3 líneas.`;

            const response = await this.model.invoke(prompt);
            return response.content.toString();
        } catch (error) {
            console.error('Error summarizing document:', error);
            return `Documento: ${document.fileName} (${this.formatFileSize(document.fileSize)})`;
        }
    }

    private buildDocumentContext(documents: Document[]): string {
        if (documents.length === 0) {
            return "El usuario no tiene documentos todavía.";
        }

        // Calcular almacenamiento total
        const totalSize = documents.reduce((sum, doc) => sum + doc.fileSize, 0);
        const totalSizeMB = (totalSize / (1024 * 1024)).toFixed(2);
        
        // Distribución por tipo
        const types = this.getTypeDistribution(documents);
        const typesSummary = Object.entries(types)
            .map(([type, count]) => `  - ${type.toUpperCase()}: ${count} archivo(s)`)
            .join('\n');

        // Documentos recientes (últimos 5)
        const recentDocs = documents
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
            .slice(0, 5)
            .map(doc => `  - ${doc.title || doc.fileName} (${this.formatFileSize(doc.fileSize)}, ${new Date(doc.createdAt).toLocaleDateString('es-ES')})`)
            .join('\n');

        // Actividad reciente
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
        
        const todayDocs = documents.filter(d => new Date(d.createdAt) >= today).length;
        const weekDocs = documents.filter(d => new Date(d.createdAt) >= weekAgo).length;

        return `📊 INFORMACIÓN DEL USUARIO:

Total de documentos: ${documents.length}
Almacenamiento usado: ${totalSizeMB} MB
Documentos hoy: ${todayDocs}
Documentos esta semana: ${weekDocs}

📁 TIPOS DE ARCHIVO:
${typesSummary}

📅 DOCUMENTOS RECIENTES:
${recentDocs}`;
    }

    private formatChatHistory(): string {
        return this.contextWindow
            .slice(-6) // Últimos 6 mensajes
            .map(msg => `${msg.role === 'user' ? 'Usuario' : 'Asistente'}: ${msg.content}`)
            .join('\n');
    }

    private getTypeDistribution(documents: Document[]): { [key: string]: number } {
        const distribution: { [key: string]: number } = {};
        
        documents.forEach(doc => {
            const ext = doc.fileName.split('.').pop()?.toLowerCase() || 'unknown';
            distribution[ext] = (distribution[ext] || 0) + 1;
        });

        return distribution;
    }

    private getSizeDistribution(documents: Document[]): any {
        const small = documents.filter(d => d.fileSize < 100000).length;
        const medium = documents.filter(d => d.fileSize >= 100000 && d.fileSize < 5000000).length;
        const large = documents.filter(d => d.fileSize >= 5000000).length;

        return { small, medium, large };
    }

    private getRecentActivity(documents: Document[]): any {
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
        const monthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);

        return {
            today: documents.filter(d => new Date(d.createdAt) >= today).length,
            thisWeek: documents.filter(d => new Date(d.createdAt) >= weekAgo).length,
            thisMonth: documents.filter(d => new Date(d.createdAt) >= monthAgo).length
        };
    }

    private async generateSuggestions(documents: Document[]): Promise<string[]> {
        const suggestions: string[] = [];
        const types = this.getTypeDistribution(documents);

        // Sugerencia de organización
        if (Object.keys(types).length > 3) {
            suggestions.push(`Considera crear ${Object.keys(types).length} carpetas por tipo de archivo`);
        }

        // Sugerencia de archivado
        const oldDocs = documents.filter(d => {
            const monthsOld = (Date.now() - new Date(d.updatedAt).getTime()) / (1000 * 60 * 60 * 24 * 30);
            return monthsOld > 3;
        });

        if (oldDocs.length > 5) {
            suggestions.push(`${oldDocs.length} documentos sin actividad reciente - considera archivarlos`);
        }

        // Sugerencia de tamaño
        const totalSize = documents.reduce((sum, doc) => sum + doc.fileSize, 0);
        const totalSizeMB = totalSize / (1024 * 1024);
        
        if (totalSizeMB > 100) {
            suggestions.push(`Espacio usado: ${totalSizeMB.toFixed(2)} MB - considera hacer backup`);
        }

        return suggestions;
    }

    private formatFileSize(bytes: number): string {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
    }

    clearContext() {
        this.contextWindow = [];
    }
}

export default new AIService();
