import React, { useState, useRef, useEffect } from 'react';
import { getDocuments, sendAIMessage, searchDocumentsAI, analyzeDocumentsAI } from '../services/api';
import styles from './AIAssistant.module.css';

interface Message {
    id: string;
    text: string;
    sender: 'user' | 'ai';
    timestamp: Date;
    type?: 'text' | 'document-list' | 'analysis' | 'suggestion';
    data?: any;
}

interface Document {
    _id: string;
    title: string;
    fileName: string;
    fileSize: number;
    mimeType: string;
    createdAt: string;
    updatedAt: string;
}

const AIAssistant: React.FC = () => {
    const [messages, setMessages] = useState<Message[]>([
        {
            id: '1',
            text: '¡Hola! 👋 Soy tu asistente IA con **Llama 3.2**.\n\nPuedo ayudarte con:\n\n🔍 **Búsqueda inteligente** - Encuentra documentos por contenido semántico\n📊 **Análisis completo** - Estadísticas y patrones de uso\n💡 **Sugerencias** - Mejora la organización de tus archivos\n💬 **Conversación natural** - Pregúntame lo que quieras\n\n¿En qué puedo ayudarte?',
            sender: 'ai',
            timestamp: new Date(),
            type: 'text'
        }
    ]);
    const [inputValue, setInputValue] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const [documents, setDocuments] = useState<Document[]>([]);
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    useEffect(() => {
        loadDocuments();
    }, []);

    const loadDocuments = async () => {
        try {
            const response = await getDocuments();
            console.log('📄 Respuesta de documentos:', response);
            if (response.success && response.data) {
                const docs = Array.isArray(response.data.documents) 
                    ? response.data.documents 
                    : (Array.isArray(response.data) ? response.data : []);
                console.log('📄 Documentos cargados en AI:', docs.length, docs);
                setDocuments(docs);
            }
        } catch (error) {
            console.error('Error loading documents:', error);
        }
    };

    const handleSend = async () => {
        if (!inputValue.trim() || loading) return;

        // Recargar documentos antes de cada consulta
        await loadDocuments();

        const userMessage: Message = {
            id: Date.now().toString(),
            text: inputValue,
            sender: 'user',
            timestamp: new Date(),
            type: 'text'
        };

        setMessages(prev => [...prev, userMessage]);
        const query = inputValue;
        setInputValue('');
        setIsTyping(true);
        setLoading(true);

        try {
            const aiResponse = await generateAIResponse(query);
            setMessages(prev => [...prev, aiResponse]);
        } catch (error) {
            const errorMessage: Message = {
                id: (Date.now() + 1).toString(),
                text: '❌ Error conectando con el servicio AI. Verifica que Ollama esté corriendo.',
                sender: 'ai',
                timestamp: new Date(),
                type: 'text'
            };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsTyping(false);
            setLoading(false);
        }
    };

    const generateAIResponse = async (userInput: string): Promise<Message> => {
        const input = userInput.toLowerCase();
        
        try {
            // Búsqueda inteligente con AI
            if (input.includes('buscar') || input.includes('encontrar') || input.includes('search')) {
                const searchTerm = input
                    .replace(/buscar|encontrar|search|mis|documentos|archivos/gi, '')
                    .trim();
                
                // Si no hay término específico, mostrar todos los documentos
                if (!searchTerm) {
                    if (documents.length > 0) {
                        return {
                            id: Date.now().toString(),
                            text: `🔍 Mostrando todos tus documentos (${documents.length}):`,
                            sender: 'ai',
                            timestamp: new Date(),
                            type: 'document-list',
                            data: documents
                        };
                    } else {
                        return {
                            id: Date.now().toString(),
                            text: `📂 No tienes documentos todavía. Sube algunos archivos para comenzar.`,
                            sender: 'ai',
                            timestamp: new Date(),
                            type: 'text'
                        };
                    }
                }
                
                const response = await searchDocumentsAI(searchTerm, documents);
                
                if (response.success && response.data.length > 0) {
                    return {
                        id: Date.now().toString(),
                        text: `🔍 Encontré ${response.data.length} documento(s) relacionado(s) con "${searchTerm}":`,
                        sender: 'ai',
                        timestamp: new Date(),
                        type: 'document-list',
                        data: response.data
                    };
                } else {
                    return {
                        id: Date.now().toString(),
                        text: `🔍 No encontré documentos relacionados con "${searchTerm}". ¿Quieres buscar algo diferente?`,
                        sender: 'ai',
                        timestamp: new Date(),
                        type: 'text'
                    };
                }
            }
            
            // Análisis completo con AI
            if (input.includes('analizar') || input.includes('análisis') || input.includes('estadística')) {
                const response = await analyzeDocumentsAI(documents);
                
                if (response.success) {
                    const analysis = response.data;
                    const typesList = Object.entries(analysis.typeDistribution)
                        .map(([type, count]) => `  • ${type.toUpperCase()}: ${count} archivos`)
                        .join('\n');

                    const totalSizeMB = (analysis.totalSize / (1024 * 1024)).toFixed(2);

                    const analysisText = `📊 **Análisis Completo de Documentos**\n\n` +
                        `📁 Total: ${analysis.totalDocuments} documentos\n` +
                        `💾 Espacio: ${totalSizeMB} MB\n\n` +
                        `**Distribución por tipo:**\n${typesList}\n\n` +
                        `**Actividad reciente:**\n` +
                        `  • Hoy: ${analysis.recentActivity.today} documentos\n` +
                        `  • Esta semana: ${analysis.recentActivity.thisWeek} documentos\n` +
                        `  • Este mes: ${analysis.recentActivity.thisMonth} documentos\n\n` +
                        (analysis.suggestions.length > 0 
                            ? `💡 **Sugerencias:**\n${analysis.suggestions.map((s: string) => `  • ${s}`).join('\n')}`
                            : '');

                    return {
                        id: Date.now().toString(),
                        text: analysisText,
                        sender: 'ai',
                        timestamp: new Date(),
                        type: 'analysis'
                    };
                }
            }

            // Chat conversacional con Llama 3.2
            console.log('💬 Enviando al AI:', { userInput, documentCount: documents.length });
            const response = await sendAIMessage(userInput, documents);
            console.log('💬 Respuesta del AI:', response);
            
            if (response.success) {
                return {
                    id: Date.now().toString(),
                    text: response.data.message,
                    sender: 'ai',
                    timestamp: new Date(),
                    type: 'text'
                };
            }

            // Fallback
            return {
                id: Date.now().toString(),
                text: 'Lo siento, no pude procesar tu solicitud. Intenta de nuevo.',
                sender: 'ai',
                timestamp: new Date(),
                type: 'text'
            };

        } catch (error) {
            console.error('Error generating AI response:', error);
            return {
                id: Date.now().toString(),
                text: '❌ Error conectando con el servicio AI.\n\nAsegúrate de que Ollama esté corriendo:\n```\ndocker exec ollama ollama pull llama3.2\ndocker-compose up -d ai-service\n```',
                sender: 'ai',
                timestamp: new Date(),
                type: 'text'
            };
        }
    };

    const quickActions = [
        { icon: '🔍', text: 'Buscar', query: 'Buscar documentos' },
        { icon: '📊', text: 'Analizar', query: 'Analizar mis documentos' },
        { icon: '💡', text: 'Sugerencias', query: '¿Cómo organizar mejor mis documentos?' },
        { icon: '📅', text: 'Recientes', query: '¿Cuáles son mis documentos más recientes?' },
        { icon: '💾', text: 'Espacio', query: '¿Cuánto espacio estoy usando?' },
        { icon: '❓', text: 'Ayuda', query: '¿Qué puedes hacer?' }
    ];

    const handleQuickAction = (query: string) => {
        setInputValue(query);
    };

    const formatFileSize = (bytes: number): string => {
        if (bytes === 0) return '0 B';
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
        return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
    };

    const formatDate = (dateStr: string): string => {
        const date = new Date(dateStr);
        const now = new Date();
        const diff = now.getTime() - date.getTime();
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        
        if (days === 0) return 'Hoy';
        if (days === 1) return 'Ayer';
        if (days < 7) return `Hace ${days} días`;
        if (days < 30) return `Hace ${Math.floor(days / 7)} semanas`;
        return date.toLocaleDateString('es-ES');
    };

    const renderMessage = (message: Message) => {
        if (message.type === 'document-list' && message.data) {
            return (
                <div className={styles.messageContent}>
                    <div className={styles.messageText}>{message.text}</div>
                    <div className={styles.documentList}>
                        {message.data.map((doc: Document) => (
                            <div key={doc._id} className={styles.documentItem}>
                                <div className={styles.docIcon}>
                                    {doc.mimeType.includes('pdf') ? '📄' :
                                     doc.mimeType.includes('image') ? '🖼️' :
                                     doc.mimeType.includes('word') ? '📝' :
                                     doc.mimeType.includes('sheet') ? '📊' : '📁'}
                                </div>
                                <div className={styles.docInfo}>
                                    <div className={styles.docTitle}>{doc.title || doc.fileName}</div>
                                    <div className={styles.docMeta}>
                                        {formatFileSize(doc.fileSize)} • {formatDate(doc.updatedAt)}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className={styles.messageTime}>
                        {message.timestamp.toLocaleTimeString('es-ES', { 
                            hour: '2-digit', 
                            minute: '2-digit' 
                        })}
                    </div>
                </div>
            );
        }

        return (
            <div className={styles.messageContent}>
                <div className={styles.messageText} style={{ whiteSpace: 'pre-line' }}>
                    {message.text}
                </div>
                <div className={styles.messageTime}>
                    {message.timestamp.toLocaleTimeString('es-ES', { 
                        hour: '2-digit', 
                        minute: '2-digit' 
                    })}
                </div>
            </div>
        );
    };

    return (
        <div className={styles.assistantContainer}>
            <div className={styles.header}>
                <div className={styles.headerLeft}>
                    <div className={styles.aiAvatar}>
                        <span className={styles.avatarIcon}>🤖</span>
                        <span className={styles.statusDot}></span>
                    </div>
                    <div className={styles.headerInfo}>
                        <h2 className={styles.title}>Asistente IA</h2>
                        <p className={styles.subtitle}>Powered by Llama 3.2</p>
                    </div>
                </div>
            </div>

            <div className={styles.messagesContainer}>
                {messages.map(message => (
                    <div 
                        key={message.id}
                        className={`${styles.message} ${
                            message.sender === 'user' ? styles.userMessage : styles.aiMessage
                        }`}
                    >
                        {message.sender === 'ai' && (
                            <div className={styles.messageAvatar}>🤖</div>
                        )}
                        {renderMessage(message)}
                        {message.sender === 'user' && (
                            <div className={styles.messageAvatar}>👤</div>
                        )}
                    </div>
                ))}

                {isTyping && (
                    <div className={`${styles.message} ${styles.aiMessage}`}>
                        <div className={styles.messageAvatar}>🤖</div>
                        <div className={styles.typingIndicator}>
                            <span></span>
                            <span></span>
                            <span></span>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            <div className={styles.quickActions}>
                {quickActions.map((action, index) => (
                    <button
                        key={index}
                        className={styles.quickActionButton}
                        onClick={() => handleQuickAction(action.query)}
                    >
                        <span className={styles.quickActionIcon}>{action.icon}</span>
                        <span className={styles.quickActionText}>{action.text}</span>
                    </button>
                ))}
            </div>

            <div className={styles.inputContainer}>
                <input
                    type="text"
                    className={styles.input}
                    placeholder="Pregúntame lo que quieras..."
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                />
                <button 
                    className={styles.sendButton}
                    onClick={handleSend}
                    disabled={!inputValue.trim() || loading}
                >
                    {loading ? '⏳' : '➤'}
                </button>
            </div>
        </div>
    );
};

export default AIAssistant;
