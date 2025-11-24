import React, { useEffect, useState } from 'react';
import ReactDOM from 'react-dom';
import { getFolderTree, createFolder, deleteFolder } from '../services/api';
import styles from './FolderTree.module.css';

interface Folder {
    _id: string;
    name: string;
    color?: string;
    children?: Folder[];
}

interface FolderTreeProps {
    onFolderSelect: (folderId: string | null) => void;
    selectedFolderId: string | null;
}

const FolderTree: React.FC<FolderTreeProps> = ({ onFolderSelect, selectedFolderId }) => {
    const [folders, setFolders] = useState<Folder[]>([]);
    const [loading, setLoading] = useState(true);
    const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set());
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [newFolderName, setNewFolderName] = useState('');
    const [newFolderParent, setNewFolderParent] = useState<string | null>(null);
    const [newFolderColor, setNewFolderColor] = useState('#3b82f6');

    useEffect(() => {
        loadFolders();
    }, []);

    const loadFolders = async () => {
        try {
            const response = await getFolderTree();
            setFolders(response.data || []);
        } catch (error) {
            console.error('Error cargando carpetas:', error);
        } finally {
            setLoading(false);
        }
    };

    const toggleFolder = (folderId: string) => {
        const newExpanded = new Set(expandedFolders);
        if (newExpanded.has(folderId)) {
            newExpanded.delete(folderId);
        } else {
            newExpanded.add(folderId);
        }
        setExpandedFolders(newExpanded);
    };

    const handleCreateFolder = async () => {
        if (!newFolderName.trim()) return;

        try {
            await createFolder(newFolderName, newFolderParent || undefined, newFolderColor);
            setShowCreateModal(false);
            setNewFolderName('');
            setNewFolderParent(null);
            setNewFolderColor('#3b82f6');
            loadFolders();
        } catch (error) {
            console.error('Error creando carpeta:', error);
            alert('Error al crear carpeta');
        }
    };

    const handleDeleteFolder = async (folderId: string, folderName: string) => {
        if (!window.confirm(`¿Eliminar la carpeta "${folderName}"? Los documentos dentro se moverán a la raíz.`)) {
            return;
        }

        try {
            await deleteFolder(folderId, 'root');
            loadFolders();
            if (selectedFolderId === folderId) {
                onFolderSelect(null);
            }
        } catch (err) {
            alert('Error al eliminar carpeta');
        }
    };

    const renderFolder = (folder: Folder, level: number = 0) => {
        const isExpanded = expandedFolders.has(folder._id);
        const isSelected = selectedFolderId === folder._id;
        const hasChildren = folder.children && folder.children.length > 0;

        return (
            <div key={folder._id} className={styles.folderItem}>
                <div 
                    className={`${styles.folderHeader} ${isSelected ? styles.selected : ''}`}
                    style={{ paddingLeft: `${level * 20 + 12}px` }}
                >
                    {hasChildren && (
                        <button
                            className={styles.expandButton}
                            onClick={() => toggleFolder(folder._id)}
                        >
                            {isExpanded ? '▼' : '▶'}
                        </button>
                    )}
                    {!hasChildren && <span className={styles.expandPlaceholder}></span>}
                    
                    <button
                        className={styles.folderButton}
                        onClick={() => onFolderSelect(folder._id)}
                    >
                        <span 
                            className={styles.folderIcon}
                            style={{ color: folder.color || '#3b82f6' }}
                        >
                            📁
                        </span>
                        <span className={styles.folderName}>{folder.name}</span>
                    </button>

                    <button
                        className={styles.addSubfolderButton}
                        onClick={() => {
                            setNewFolderParent(folder._id);
                            setShowCreateModal(true);
                        }}
                        title="Crear subcarpeta"
                    >
                        +
                    </button>

                    <button
                        className={styles.deleteButton}
                        onClick={() => handleDeleteFolder(folder._id, folder.name)}
                        title="Eliminar carpeta"
                    >
                        🗑️
                    </button>
                </div>

                {isExpanded && hasChildren && (
                    <div className={styles.children}>
                        {folder.children && folder.children.map(child => renderFolder(child, level + 1))}
                    </div>
                )}
            </div>
        );
    };

    if (loading) {
        return <div className={styles.loading}>Cargando carpetas...</div>;
    }

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h3 className={styles.title}>📂 Carpetas</h3>
                <button 
                    className={styles.createButton}
                    onClick={() => {
                        setNewFolderParent(null);
                        setShowCreateModal(true);
                    }}
                >
                    + Nueva
                </button>
            </div>

            <div 
                className={`${styles.rootFolder} ${selectedFolderId === null ? styles.selected : ''}`}
                onClick={() => onFolderSelect(null)}
            >
                <span className={styles.folderIcon}>🏠</span>
                <span className={styles.folderName}>Todos los documentos</span>
            </div>

            <div className={styles.folderList}>
                {folders.map(folder => renderFolder(folder))}
            </div>

            {folders.length === 0 && (
                <div className={styles.emptyState}>
                    <p>No hay carpetas</p>
                    <p className={styles.emptyHint}>Crea una para organizar tus documentos</p>
                </div>
            )}

            {showCreateModal && ReactDOM.createPortal(
                <div className={styles.modalOverlay} onClick={() => setShowCreateModal(false)}>
                    <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
                        <h3 className={styles.modalTitle}>Nueva Carpeta</h3>
                        
                        <div className={styles.formGroup}>
                            <label className={styles.label}>Nombre</label>
                            <input
                                type="text"
                                className={styles.input}
                                value={newFolderName}
                                onChange={(e) => setNewFolderName(e.target.value)}
                                placeholder="Mi carpeta"
                                autoFocus
                                onKeyPress={(e) => e.key === 'Enter' && handleCreateFolder()}
                            />
                        </div>

                        <div className={styles.formGroup}>
                            <label className={styles.label}>Color</label>
                            <div className={styles.colorPicker}>
                                {['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899'].map(color => (
                                    <button
                                        key={color}
                                        className={`${styles.colorOption} ${newFolderColor === color ? styles.selectedColor : ''}`}
                                        style={{ backgroundColor: color }}
                                        onClick={() => setNewFolderColor(color)}
                                    />
                                ))}
                            </div>
                        </div>

                        <div className={styles.modalActions}>
                            <button 
                                className={styles.cancelButton}
                                onClick={() => setShowCreateModal(false)}
                            >
                                Cancelar
                            </button>
                            <button 
                                className={styles.saveButton}
                                onClick={handleCreateFolder}
                                disabled={!newFolderName.trim()}
                            >
                                Crear
                            </button>
                        </div>
                    </div>
                </div>,
                document.body
            )}
        </div>
    );
};

export default FolderTree;
