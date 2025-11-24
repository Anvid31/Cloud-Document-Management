import React, { useEffect, useState } from 'react';
import { getFolderTree } from '../services/api';
import styles from './MoveFolderModal.module.css';

interface Folder {
    _id: string;
    name: string;
    color?: string;
    children?: Folder[];
}

interface MoveFolderModalProps {
    currentFolderId?: string | null;
    onMove: (folderId: string | null) => void;
    onClose: () => void;
}

const MoveFolderModal: React.FC<MoveFolderModalProps> = ({ currentFolderId, onMove, onClose }) => {
    const [folders, setFolders] = useState<Folder[]>([]);
    const [selectedFolderId, setSelectedFolderId] = useState<string | null>(currentFolderId || null);
    const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set());

    useEffect(() => {
        loadFolders();
    }, []);

    const loadFolders = async () => {
        try {
            const response = await getFolderTree();
            if (response.success) {
                setFolders(response.data);
            }
        } catch (err) {
            console.error('Error loading folders:', err);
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

    const renderFolder = (folder: Folder, level: number = 0) => {
        const isExpanded = expandedFolders.has(folder._id);
        const isSelected = selectedFolderId === folder._id;
        const hasChildren = folder.children && folder.children.length > 0;

        return (
            <div key={folder._id} className={styles.folderItem}>
                <div
                    className={`${styles.folderRow} ${isSelected ? styles.selected : ''}`}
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
                    {!hasChildren && <div className={styles.expandSpacer} />}
                    <button
                        className={styles.folderButton}
                        onClick={() => setSelectedFolderId(folder._id)}
                    >
                        <span
                            className={styles.folderIcon}
                            style={{ color: folder.color || '#f59e0b' }}
                        >
                            📁
                        </span>
                        <span className={styles.folderName}>{folder.name}</span>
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

    return (
        <div className={styles.modalOverlay} onClick={onClose}>
            <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
                <div className={styles.modalHeader}>
                    <h3>📁 Mover a Carpeta</h3>
                    <button className={styles.closeButton} onClick={onClose}>×</button>
                </div>
                <div className={styles.modalBody}>
                    <button
                        className={`${styles.rootFolderButton} ${selectedFolderId === null ? styles.selected : ''}`}
                        onClick={() => setSelectedFolderId(null)}
                    >
                        🏠 Raíz (Sin carpeta)
                    </button>
                    <div className={styles.folderList}>
                        {folders.map(folder => renderFolder(folder))}
                    </div>
                </div>
                <div className={styles.modalFooter}>
                    <button className={styles.cancelButton} onClick={onClose}>
                        Cancelar
                    </button>
                    <button 
                        className={styles.submitButton}
                        onClick={() => onMove(selectedFolderId)}
                    >
                        Mover Aquí
                    </button>
                </div>
            </div>
        </div>
    );
};

export default MoveFolderModal;
