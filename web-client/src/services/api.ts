import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:3000';

interface LoginCredentials {
    email: string;
    password: string;
}

interface UserData {
    email: string;
    password: string;
    name?: string;
}

export const login = async (credentials: LoginCredentials) => {
    try {
        const response = await axios.post(`${API_BASE_URL}/auth/login`, credentials);
        return response.data;
    } catch (error) {
        // @ts-ignore
        throw error.response?.data || error.message;
    }
};

export const register = async (userData: UserData) => {
    try {
        const response = await axios.post(`${API_BASE_URL}/auth/register`, userData);
        return response.data;
    } catch (error) {
        // @ts-ignore
        throw error.response?.data || error.message;
    }
};

export const uploadDocument = async (formData: FormData) => {
    try {
        const token = localStorage.getItem('token');
        
        // Paso 1: Subir archivo al storage service
        const storageResponse = await axios.post(`${API_BASE_URL}/storage/upload`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
                'Authorization': `Bearer ${token}`
            },
        });

        const fileData = storageResponse.data.data;
        
        // Paso 2: Registrar documento en document service
        const documentData = {
            title: formData.get('title') || fileData.fileName,
            description: formData.get('description') || '',
            fileName: fileData.fileName,
            fileSize: fileData.fileSize,
            mimeType: fileData.mimeType,
            fileUrl: fileData.fileUrl,
            storageId: fileData.storageId,
            tags: []
        };

        const documentResponse = await axios.post(`${API_BASE_URL}/documents`, documentData, {
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
        });

        return documentResponse.data;
    } catch (error) {
        // @ts-ignore
        throw error.response?.data || error.message;
    }
};

export const getDocuments = async () => {
    try {
        const token = localStorage.getItem('token');
        const response = await axios.get(`${API_BASE_URL}/documents`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        return response.data;
    } catch (error) {
        // @ts-ignore
        throw error.response?.data || error.message;
    }
};

export const getStats = async () => {
    try {
        const token = localStorage.getItem('token');
        const response = await axios.get(`${API_BASE_URL}/documents/stats`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        return response.data;
    } catch (error) {
        // @ts-ignore
        throw error.response?.data || error.message;
    }
};

// Carpetas
export const createFolder = async (name: string, parentId?: string, color?: string) => {
    try {
        const token = localStorage.getItem('token');
        const response = await axios.post(`${API_BASE_URL}/documents/folders`, {
            name,
            parentId,
            color
        }, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        return response.data;
    } catch (error) {
        // @ts-ignore
        throw error.response?.data || error.message;
    }
};

export const getFolders = async (parentId?: string) => {
    try {
        const token = localStorage.getItem('token');
        const params = parentId ? `?parentId=${parentId}` : '';
        const response = await axios.get(`${API_BASE_URL}/documents/folders${params}`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        return response.data;
    } catch (error) {
        // @ts-ignore
        throw error.response?.data || error.message;
    }
};

export const getFolderTree = async () => {
    try {
        const token = localStorage.getItem('token');
        const response = await axios.get(`${API_BASE_URL}/documents/folders/tree`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        return response.data;
    } catch (error) {
        // @ts-ignore
        throw error.response?.data || error.message;
    }
};

export const updateFolder = async (id: string, data: any) => {
    try {
        const token = localStorage.getItem('token');
        const response = await axios.put(`${API_BASE_URL}/documents/folders/${id}`, data, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        return response.data;
    } catch (error) {
        // @ts-ignore
        throw error.response?.data || error.message;
    }
};

export const deleteFolder = async (id: string, moveDocumentsTo?: string) => {
    try {
        const token = localStorage.getItem('token');
        const params = moveDocumentsTo ? `?moveDocumentsTo=${moveDocumentsTo}` : '';
        const response = await axios.delete(`${API_BASE_URL}/documents/folders/${id}${params}`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        return response.data;
    } catch (error) {
        // @ts-ignore
        throw error.response?.data || error.message;
    }
};

// Vista previa
export const getPreviewUrl = (storageId: string) => {
    return `${API_BASE_URL}/storage/files/${storageId}/preview`;
};

// Operaciones de menú contextual
export const moveDocumentToFolder = async (documentId: string, folderId: string | null) => {
    try {
        const token = localStorage.getItem('token');
        const response = await axios.put(`${API_BASE_URL}/documents/${documentId}/move`, {
            folderId
        }, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        return response.data;
    } catch (error) {
        // @ts-ignore
        throw error.response?.data || error.message;
    }
};

export const renameDocument = async (documentId: string, title: string) => {
    try {
        const token = localStorage.getItem('token');
        const response = await axios.put(`${API_BASE_URL}/documents/${documentId}/rename`, {
            title
        }, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        return response.data;
    } catch (error) {
        // @ts-ignore
        throw error.response?.data || error.message;
    }
};

export const setDocumentColor = async (documentId: string, color: string | null) => {
    try {
        const token = localStorage.getItem('token');
        const response = await axios.put(`${API_BASE_URL}/documents/${documentId}/color`, {
            color
        }, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        return response.data;
    } catch (error) {
        // @ts-ignore
        throw error.response?.data || error.message;
    }
};

export const toggleDocumentFavorite = async (documentId: string) => {
    try {
        const token = localStorage.getItem('token');
        const response = await axios.put(`${API_BASE_URL}/documents/${documentId}/favorite`, {}, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        return response.data;
    } catch (error) {
        // @ts-ignore
        throw error.response?.data || error.message;
    }
};

export const deleteDocument = async (documentId: string) => {
    try {
        const token = localStorage.getItem('token');
        const response = await axios.delete(`${API_BASE_URL}/documents/${documentId}`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        return response.data;
    } catch (error) {
        // @ts-ignore
        throw error.response?.data || error.message;
    }
};

// Operaciones masivas
export const bulkMoveDocuments = async (documentIds: string[], folderId: string | null) => {
    try {
        const token = localStorage.getItem('token');
        const response = await axios.post(`${API_BASE_URL}/documents/bulk/move`, {
            documentIds,
            folderId
        }, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        return response.data;
    } catch (error) {
        // @ts-ignore
        throw error.response?.data || error.message;
    }
};

export const bulkSetColor = async (documentIds: string[], color: string | null) => {
    try {
        const token = localStorage.getItem('token');
        const response = await axios.post(`${API_BASE_URL}/documents/bulk/color`, {
            documentIds,
            color
        }, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        return response.data;
    } catch (error) {
        // @ts-ignore
        throw error.response?.data || error.message;
    }
};

export const bulkDeleteDocuments = async (documentIds: string[]) => {
    try {
        const token = localStorage.getItem('token');
        const response = await axios.post(`${API_BASE_URL}/documents/bulk/delete`, {
            documentIds
        }, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        return response.data;
    } catch (error) {
        // @ts-ignore
        throw error.response?.data || error.message;
    }
};

// Smart Links
export const createShareLink = async (documentId: string, options: any) => {
    try {
        const token = localStorage.getItem('token');
        const response = await axios.post(`${API_BASE_URL}/documents/${documentId}/share`, options, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        return response.data;
    } catch (error) {
        // @ts-ignore
        throw error.response?.data || error.message;
    }
};

export const getShareLinks = async (documentId: string) => {
    try {
        const token = localStorage.getItem('token');
        const response = await axios.get(`${API_BASE_URL}/documents/${documentId}/links`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        return response.data;
    } catch (error) {
        // @ts-ignore
        throw error.response?.data || error.message;
    }
};

export const revokeShareLink = async (linkId: string) => {
    try {
        const token = localStorage.getItem('token');
        const response = await axios.delete(`${API_BASE_URL}/documents/links/${linkId}`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        return response.data;
    } catch (error) {
        // @ts-ignore
        throw error.response?.data || error.message;
    }
};

export const accessShareLink = async (token: string, password?: string) => {
    try {
        const response = await axios.post(`${API_BASE_URL}/documents/shared/${token}/access`, {
            password
        });
        return response.data;
    } catch (error) {
        // @ts-ignore
        throw error.response?.data || error.message;
    }
};

// Productividad
export const getProductivityStats = async () => {
    try {
        const token = localStorage.getItem('token');
        const response = await axios.get(`${API_BASE_URL}/documents/productivity/stats`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        return response.data;
    } catch (error) {
        // @ts-ignore
        throw error.response?.data || error.message;
    }
};

// Automatización
export const getAutomationRules = async () => {
    try {
        const token = localStorage.getItem('token');
        const response = await axios.get(`${API_BASE_URL}/documents/automation/rules`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        return response.data;
    } catch (error) {
        // @ts-ignore
        throw error.response?.data || error.message;
    }
};

export const toggleAutomationRule = async (ruleId: string, enabled: boolean) => {
    try {
        const token = localStorage.getItem('token');
        const response = await axios.put(`${API_BASE_URL}/documents/automation/rules/${ruleId}`, {
            enabled
        }, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        return response.data;
    } catch (error) {
        // @ts-ignore
        throw error.response?.data || error.message;
    }
};

// Asistente IA - Conectado con servicio real
const AI_SERVICE_URL = 'http://localhost:3005';

export const sendAIMessage = async (message: string, documents: any[]) => {
    try {
        const response = await axios.post(`${AI_SERVICE_URL}/api/ai/chat`, {
            message,
            documents
        });
        return response.data;
    } catch (error) {
        console.error('AI Service error:', error);
        // @ts-ignore
        throw error.response?.data || error.message;
    }
};

export const searchDocumentsAI = async (query: string, documents: any[]) => {
    try {
        const response = await axios.post(`${AI_SERVICE_URL}/api/ai/documents/search`, {
            query,
            documents
        });
        return response.data;
    } catch (error) {
        console.error('AI Search error:', error);
        // @ts-ignore
        throw error.response?.data || error.message;
    }
};

export const analyzeDocumentsAI = async (documents: any[]) => {
    try {
        const response = await axios.post(`${AI_SERVICE_URL}/api/ai/documents/analyze`, {
            documents
        });
        return response.data;
    } catch (error) {
        console.error('AI Analysis error:', error);
        // @ts-ignore
        throw error.response?.data || error.message;
    }
};

export const summarizeDocumentAI = async (document: any) => {
    try {
        const response = await axios.post(`${AI_SERVICE_URL}/api/ai/documents/summarize`, {
            document
        });
        return response.data;
    } catch (error) {
        console.error('AI Summarize error:', error);
        // @ts-ignore
        throw error.response?.data || error.message;
    }
};

export const summarizeDocument = async (documentId: string) => {
    try {
        const token = localStorage.getItem('token');
        const response = await axios.post(`${API_BASE_URL}/ai/summarize`, {
            documentId
        }, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        return response.data;
    } catch (error) {
        // @ts-ignore
        throw error.response?.data || error.message;
    }
};

export const analyzeDocuments = async () => {
    try {
        const token = localStorage.getItem('token');
        const response = await axios.post(`${API_BASE_URL}/ai/analyze`, {}, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        return response.data;
    } catch (error) {
        // @ts-ignore
        throw error.response?.data || error.message;
    }
};