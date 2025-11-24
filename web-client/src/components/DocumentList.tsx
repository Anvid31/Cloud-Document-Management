import { useEffect, useState } from 'react';
import { getDocuments, moveDocumentToFolder, renameDocument, setDocumentColor, toggleDocumentFavorite, deleteDocument, bulkMoveDocuments, bulkSetColor, bulkDeleteDocuments, createShareLink } from '../services/api';
import DocumentPreview from './DocumentPreview';
import ContextMenu from './ContextMenu';
import RenameModal from './RenameModal';
import ColorPickerModal from './ColorPickerModal';
import MoveFolderModal from './MoveFolderModal';
import BulkActionsBar from './BulkActionsBar';
import ShareLinkModal, { ShareLinkOptions } from './ShareLinkModal';
import styles from './DocumentList.module.css';

interface Document {
    _id: string;
    title: string;
    description?: string;
    fileUrl: string;
    fileName: string;
    mimeType: string;
    fileSize: number;
    storageId?: string;
    status: 'active' | 'pending' | 'archived';
    createdAt: string;
    userId: string;
    color?: string;
    isFavorite?: boolean;
    folderId?: string;
}

interface DocumentListProps {
    folderId?: string | null;
    viewMode?: 'grid' | 'list';
}

const DocumentList: React.FC<DocumentListProps> = ({ folderId, viewMode = 'grid' }) => {
    const [documents, setDocuments] = useState<Document[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [filter, setFilter] = useState<string>('all');
    const [searchTerm, setSearchTerm] = useState<string>('');
    const [previewDocument, setPreviewDocument] = useState<Document | null>(null);
    const [contextMenu, setContextMenu] = useState<{ x: number; y: number; document: Document } | null>(null);
    const [renameModal, setRenameModal] = useState<Document | null>(null);
    const [colorModal, setColorModal] = useState<Document | null>(null);
    const [moveModal, setMoveModal] = useState<Document | null>(null);
    const [shareModal, setShareModal] = useState<Document | null>(null);
    const [selectedDocuments, setSelectedDocuments] = useState<Set<string>>(new Set());
    const [sharedLink, setSharedLink] = useState<string | null>(null);

    useEffect(() => {
        fetchDocuments();
    }, [folderId]);

    const fetchDocuments = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (folderId !== undefined) {
                params.append('folderId', folderId === null ? 'root' : folderId);
            }
            
            const response = await getDocuments();
            let docs = response.data?.documents || [];
            
            // Filtrar por carpeta en el cliente si es necesario
            if (folderId !== undefined) {
                docs = docs.filter((doc: any) => {
                    if (folderId === null) {
                        return !doc.folderId;
                    }
                    return doc.folderId === folderId;
                });
            }
            
            setDocuments(docs);
        } catch (err) {
            setError('Error al cargar los documentos');
        } finally {
            setLoading(false);
        }
    };

    const getFileIcon = (mimeType?: string) => {
        if (!mimeType) return '📄';
        const type = mimeType.toLowerCase();
        
        // Documentos
        if (type.includes('pdf')) return '📕';
        if (type.includes('word') || type.includes('doc')) return '📘';
        if (type.includes('excel') || type.includes('sheet') || type.includes('spreadsheet')) return '📗';
        if (type.includes('powerpoint') || type.includes('presentation')) return '📙';
        if (type.includes('text')) return '📝';
        
        // Media
        if (type.includes('image') || type.includes('png') || type.includes('jpg') || type.includes('jpeg') || type.includes('gif')) return '🖼️';
        if (type.includes('video') || type.includes('mp4') || type.includes('mov')) return '🎬';
        if (type.includes('audio') || type.includes('mp3') || type.includes('wav')) return '🎵';
        
        // Código y desarrollo
        if (type.includes('zip') || type.includes('rar') || type.includes('compressed')) return '📦';
        if (type.includes('javascript') || type.includes('typescript')) return '💻';
        if (type.includes('json') || type.includes('xml')) return '⚙️';
        if (type.includes('html') || type.includes('css')) return '🌐';
        
        return '📄';
    };

    const formatFileSize = (bytes: number) => {
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
        return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('es-ES', { 
            year: 'numeric', 
            month: 'short', 
            day: 'numeric' 
        });
    };

    const filteredDocuments = documents.filter(doc => {
        const matchesSearch = doc.title.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesFilter = filter === 'all' || doc.status === filter;
        return matchesSearch && matchesFilter;
    });

    const handleDownload = (doc: Document) => {
        const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:3000';
        const downloadUrl = `${API_BASE_URL}/storage${doc.fileUrl}`;
        window.open(downloadUrl, '_blank');
    };

    const handlePreview = (doc: Document) => {
        setPreviewDocument(doc);
    };

    const canPreview = (mimeType: string) => {
        return mimeType?.startsWith('image/') || 
               mimeType === 'application/pdf' || 
               mimeType?.startsWith('text/');
    };

    const handleDelete = async (docId: string) => {
        if (window.confirm('¿Estás seguro de eliminar este documento?')) {
            try {
                await deleteDocument(docId);
                fetchDocuments();
            } catch (err) {
                alert('Error al eliminar documento');
            }
        }
    };

    const handleContextMenu = (e: React.MouseEvent, doc: Document) => {
        e.preventDefault();
        setContextMenu({ x: e.clientX, y: e.clientY, document: doc });
    };

    const handleMove = async (doc: Document, folderId: string | null) => {
        try {
            await moveDocumentToFolder(doc._id, folderId);
            setMoveModal(null);
            fetchDocuments();
        } catch (err) {
            alert('Error al mover documento');
        }
    };

    const handleRename = async (doc: Document, newName: string) => {
        try {
            await renameDocument(doc._id, newName);
            setRenameModal(null);
            fetchDocuments();
        } catch (err) {
            alert('Error al renombrar documento');
        }
    };

    const handleColorChange = async (doc: Document, color: string | null) => {
        try {
            await setDocumentColor(doc._id, color);
            setColorModal(null);
            fetchDocuments();
        } catch (err) {
            alert('Error al cambiar color');
        }
    };

    const handleToggleFavorite = async (doc: Document) => {
        try {
            await toggleDocumentFavorite(doc._id);
            fetchDocuments();
        } catch (err) {
            alert('Error al marcar favorito');
        }
    };

    const handleArchive = async (doc: Document) => {
        try {
            // Alternar entre 'archived' y 'active'
            const newStatus = doc.status === 'archived' ? 'active' : 'archived';
            const response = await fetch(`http://localhost:3001/api/documents/${doc._id}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify({ status: newStatus })
            });
            if (!response.ok) throw new Error('Error al cambiar estado');
            fetchDocuments();
        } catch (err) {
            alert('Error al archivar/desarchivar documento');
        }
    };

    // Operaciones masivas
    const toggleDocumentSelection = (documentId: string) => {
        const newSelection = new Set(selectedDocuments);
        if (newSelection.has(documentId)) {
            newSelection.delete(documentId);
        } else {
            newSelection.add(documentId);
        }
        setSelectedDocuments(newSelection);
    };

    const toggleSelectAll = () => {
        if (selectedDocuments.size === filteredDocuments.length) {
            setSelectedDocuments(new Set());
        } else {
            setSelectedDocuments(new Set(filteredDocuments.map(doc => doc._id)));
        }
    };

    const handleBulkMove = async (folderId: string | null) => {
        try {
            await bulkMoveDocuments(Array.from(selectedDocuments), folderId);
            setSelectedDocuments(new Set());
            fetchDocuments();
        } catch (err) {
            alert('Error en operación masiva de mover');
        }
    };

    const handleBulkColor = async (color: string | null) => {
        try {
            await bulkSetColor(Array.from(selectedDocuments), color);
            setSelectedDocuments(new Set());
            fetchDocuments();
        } catch (err) {
            alert('Error en operación masiva de color');
        }
    };

    const handleBulkDelete = async () => {
        try {
            await bulkDeleteDocuments(Array.from(selectedDocuments));
            setSelectedDocuments(new Set());
            fetchDocuments();
        } catch (err) {
            alert('Error en operación masiva de eliminar');
        }
    };

    // Smart Links
    const handleCreateShareLink = async (options: ShareLinkOptions) => {
        if (!shareModal) return;

        try {
            const response = await createShareLink(shareModal._id, options);
            console.log('📎 Respuesta de createShareLink:', response);
            
            // El backend devuelve { success: true, message: "...", data: { token, url, ... } }
            const linkUrl = response.data?.url || response.url;
            
            if (!linkUrl) {
                console.error('❌ No se recibió URL en la respuesta:', response);
                alert('Error: No se generó el enlace correctamente');
                return;
            }
            
            setSharedLink(linkUrl);
            setShareModal(null);
            
            // Limpiar notificación después de 8 segundos
            setTimeout(() => {
                setSharedLink(null);
            }, 8000);
        } catch (err) {
            console.error('❌ Error creando enlace:', err);
            alert('Error al crear enlace compartido');
        }
    };

    if (loading) {
        return (
            <div className={styles.loadingContainer}>
                <div className={styles.spinner}></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className={styles.errorMessage}>
                ⚠️ {error}
            </div>
        );
    }

    return (
        <div className={styles.documentListContainer}>
            <div className={styles.filterBar}>
                {filteredDocuments.length > 0 && (
                    <label className={styles.selectAll}>
                        <input
                            type="checkbox"
                            checked={selectedDocuments.size === filteredDocuments.length && filteredDocuments.length > 0}
                            onChange={toggleSelectAll}
                        />
                        <span>Seleccionar todo</span>
                    </label>
                )}
                <input
                    type="text"
                    placeholder="🔍 Buscar documentos..."
                    className={styles.searchInput}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
                <button
                    className={`${styles.filterButton} ${filter === 'all' ? styles.filterButtonActive : ''}`}
                    onClick={() => setFilter('all')}
                >
                    Todos
                </button>
                <button
                    className={`${styles.filterButton} ${filter === 'active' ? styles.filterButtonActive : ''}`}
                    onClick={() => setFilter('active')}
                >
                    Activos
                </button>
                <button
                    className={`${styles.filterButton} ${filter === 'archived' ? styles.filterButtonActive : ''}`}
                    onClick={() => setFilter('archived')}
                >
                    Archivados
                </button>
            </div>

            {filteredDocuments.length === 0 ? (
                <div className={styles.emptyState}>
                    <div className={styles.emptyIcon}>📭</div>
                    <h3 className={styles.emptyTitle}>No hay documentos</h3>
                    <p className={styles.emptySubtitle}>
                        {searchTerm 
                            ? 'No se encontraron documentos con ese nombre' 
                            : 'Comienza subiendo tu primer documento'}
                    </p>
                </div>
            ) : (
                <div className={viewMode === 'grid' ? styles.documentsGrid : styles.documentsList}>
                    {filteredDocuments.map((doc) => (
                        <div 
                            key={doc._id} 
                            className={viewMode === 'grid' ? styles.documentCard : styles.documentListItem}
                            style={doc.color ? { backgroundColor: doc.color } : undefined}
                            onContextMenu={(e) => handleContextMenu(e, doc)}
                        >
                            <div className={styles.selectionCheckbox}>
                                <input
                                    type="checkbox"
                                    checked={selectedDocuments.has(doc._id)}
                                    onChange={() => toggleDocumentSelection(doc._id)}
                                    onClick={(e) => e.stopPropagation()}
                                />
                            </div>
                            {doc.isFavorite && (
                                <div className={styles.favoritebadge}>⭐</div>
                            )}
                            <div className={styles.documentHeader}>
                                <div className={styles.documentIcon}>
                                    {getFileIcon(doc.mimeType)}
                                </div>
                                <div className={styles.documentActions}>
                                    <button
                                        className={styles.iconButton}
                                        onClick={() => setShareModal(doc)}
                                        title="Compartir"
                                    >
                                        🔗
                                    </button>
                                    {canPreview(doc.mimeType) && (
                                        <button
                                            className={styles.iconButton}
                                            onClick={() => handlePreview(doc)}
                                            title="Vista previa"
                                        >
                                            👁️
                                        </button>
                                    )}
                                    <button
                                        className={styles.iconButton}
                                        onClick={() => handleDownload(doc)}
                                        title="Descargar"
                                    >
                                        ⬇️
                                    </button>
                                </div>
                            </div>

                            <h3 className={styles.documentTitle} title={doc.title}>
                                {doc.title}
                            </h3>

                            {doc.description && (
                                <div className={styles.documentMeta}>
                                    <div className={styles.metaItem}>
                                        <span className={styles.metaIcon}>📝</span>
                                        <span>{doc.description}</span>
                                    </div>
                                </div>
                            )}

                            <div className={styles.documentMeta}>
                                <div className={styles.metaItem}>
                                    <span className={styles.metaIcon}>📅</span>
                                    <span>{formatDate(doc.createdAt)}</span>
                                </div>
                                <div className={styles.metaItem}>
                                    <span className={styles.metaIcon}>📄</span>
                                    <span>{doc.fileName}</span>
                                </div>
                            </div>

                            <div className={styles.documentFooter}>
                                <span className={styles.documentSize}>
                                    {formatFileSize(doc.fileSize)}
                                </span>
                                <span
                                    className={`${styles.documentStatus} ${
                                        doc.status === 'active'
                                            ? styles.statusActive
                                            : styles.statusArchived
                                    }`}
                                >
                                    {doc.status === 'active' ? '✓ Activo' : '📦 Archivado'}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {previewDocument && (
                <DocumentPreview
                    document={previewDocument}
                    onClose={() => setPreviewDocument(null)}
                />
            )}

            {contextMenu && (
                <ContextMenu
                    x={contextMenu.x}
                    y={contextMenu.y}
                    onClose={() => setContextMenu(null)}
                    options={[
                        {
                            label: 'Mover a carpeta',
                            icon: '📁',
                            onClick: () => setMoveModal(contextMenu.document)
                        },
                        {
                            label: 'Renombrar',
                            icon: '✏️',
                            onClick: () => setRenameModal(contextMenu.document)
                        },
                        {
                            label: 'Cambiar color',
                            icon: '🎨',
                            onClick: () => setColorModal(contextMenu.document)
                        },
                        {
                            label: contextMenu.document.isFavorite ? 'Quitar de favoritos' : 'Marcar como favorito',
                            icon: '⭐',
                            onClick: () => handleToggleFavorite(contextMenu.document)
                        },
                        {
                            label: contextMenu.document.status === 'archived' ? 'Desarchivar' : 'Archivar',
                            icon: '📦',
                            onClick: () => handleArchive(contextMenu.document)
                        },
                        {
                            label: 'Eliminar',
                            icon: '🗑️',
                            onClick: () => handleDelete(contextMenu.document._id),
                            color: '#ef4444',
                            divider: true
                        }
                    ]}
                />
            )}

            {renameModal && (
                <RenameModal
                    currentName={renameModal.title}
                    onRename={(newName) => handleRename(renameModal, newName)}
                    onClose={() => setRenameModal(null)}
                />
            )}

            {colorModal && (
                <ColorPickerModal
                    onSelectColor={(color) => handleColorChange(colorModal, color)}
                    onClose={() => setColorModal(null)}
                />
            )}

            {moveModal && (
                <MoveFolderModal
                    currentFolderId={moveModal.folderId}
                    onMove={(folderId) => handleMove(moveModal, folderId)}
                    onClose={() => setMoveModal(null)}
                />
            )}

            {selectedDocuments.size > 0 && (
                <BulkActionsBar
                    selectedCount={selectedDocuments.size}
                    onMove={handleBulkMove}
                    onColor={handleBulkColor}
                    onDelete={handleBulkDelete}
                    onClearSelection={() => setSelectedDocuments(new Set())}
                />
            )}

            {shareModal && (
                <ShareLinkModal
                    documentId={shareModal._id}
                    documentTitle={shareModal.title}
                    onClose={() => {
                        setShareModal(null);
                        setSharedLink(null);
                    }}
                    onCreateLink={handleCreateShareLink}
                />
            )}

            {sharedLink && (
                <div className={styles.linkNotification}>
                    <div className={styles.linkNotificationContent}>
                        <span>✅ Enlace creado exitosamente</span>
                        <div className={styles.linkUrl}>
                            <input
                                type="text"
                                value={sharedLink}
                                readOnly
                                onClick={(e) => {
                                    const target = e.target;
                                    if (target instanceof HTMLInputElement) {
                                        target.select();
                                    }
                                    navigator.clipboard.writeText(sharedLink);
                                }}
                            />
                            <button onClick={() => {
                                navigator.clipboard.writeText(sharedLink);
                                alert('Enlace copiado al portapapeles');
                            }}>
                                📋 Copiar
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DocumentList;