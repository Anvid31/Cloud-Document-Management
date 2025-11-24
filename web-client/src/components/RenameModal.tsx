import React, { useState } from 'react';
import styles from './RenameModal.module.css';

interface RenameModalProps {
    currentName: string;
    onRename: (newName: string) => void;
    onClose: () => void;
}

const RenameModal: React.FC<RenameModalProps> = ({ currentName, onRename, onClose }) => {
    const [newName, setNewName] = useState(currentName);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (newName.trim()) {
            onRename(newName.trim());
        }
    };

    return (
        <div className={styles.modalOverlay} onClick={onClose}>
            <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
                <div className={styles.modalHeader}>
                    <h3>✏️ Renombrar Documento</h3>
                    <button className={styles.closeButton} onClick={onClose}>×</button>
                </div>
                <form onSubmit={handleSubmit}>
                    <div className={styles.modalBody}>
                        <input
                            type="text"
                            className={styles.input}
                            value={newName}
                            onChange={(e) => setNewName(e.target.value)}
                            placeholder="Nombre del documento"
                            autoFocus
                        />
                    </div>
                    <div className={styles.modalFooter}>
                        <button type="button" className={styles.cancelButton} onClick={onClose}>
                            Cancelar
                        </button>
                        <button type="submit" className={styles.submitButton}>
                            Renombrar
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default RenameModal;
