import { useState } from 'react';
import styles from './BulkActionsBar.module.css';
import ColorPickerModal from './ColorPickerModal';
import MoveFolderModal from './MoveFolderModal';

interface BulkActionsBarProps {
    selectedCount: number;
    onMove: (folderId: string | null) => void;
    onColor: (color: string | null) => void;
    onDelete: () => void;
    onClearSelection: () => void;
}

const BulkActionsBar: React.FC<BulkActionsBarProps> = ({
    selectedCount,
    onMove,
    onColor,
    onDelete,
    onClearSelection
}) => {
    const [showColorModal, setShowColorModal] = useState(false);
    const [showMoveModal, setShowMoveModal] = useState(false);

    const handleColorChange = (color: string | null) => {
        onColor(color);
        setShowColorModal(false);
    };

    const handleMove = (folderId: string | null) => {
        onMove(folderId);
        setShowMoveModal(false);
    };

    const handleDelete = () => {
        if (window.confirm(`¿Estás seguro de eliminar ${selectedCount} documento(s)?`)) {
            onDelete();
        }
    };

    return (
        <>
            <div className={styles.bulkActionsBar}>
                <div className={styles.leftSection}>
                    <span className={styles.count}>
                        {selectedCount} documento{selectedCount !== 1 ? 's' : ''} seleccionado{selectedCount !== 1 ? 's' : ''}
                    </span>
                    <button className={styles.clearButton} onClick={onClearSelection}>
                        Limpiar selección
                    </button>
                </div>

                <div className={styles.actions}>
                    <button className={styles.actionButton} onClick={() => setShowMoveModal(true)} title="Mover">
                        📁 Mover
                    </button>
                    <button className={styles.actionButton} onClick={() => setShowColorModal(true)} title="Cambiar color">
                        🎨 Color
                    </button>
                    <button className={`${styles.actionButton} ${styles.deleteButton}`} onClick={handleDelete} title="Eliminar">
                        🗑️ Eliminar
                    </button>
                </div>
            </div>

            {showColorModal && (
                <ColorPickerModal
                    onSelectColor={handleColorChange}
                    onClose={() => setShowColorModal(false)}
                />
            )}

            {showMoveModal && (
                <MoveFolderModal
                    onMove={handleMove}
                    onClose={() => setShowMoveModal(false)}
                />
            )}
        </>
    );
};

export default BulkActionsBar;
