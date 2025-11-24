import { useState } from 'react';
import styles from './ShareLinkModal.module.css';

interface ShareLinkModalProps {
    documentId: string;
    documentTitle: string;
    onClose: () => void;
    onCreateLink: (options: ShareLinkOptions) => void;
}

export interface ShareLinkOptions {
    expiresInHours?: number;
    maxDownloads?: number;
    canDownload: boolean;
    password?: string;
}

const ShareLinkModal: React.FC<ShareLinkModalProps> = ({
    documentId,
    documentTitle,
    onClose,
    onCreateLink
}) => {
    const [expiresInHours, setExpiresInHours] = useState<number>(24);
    const [maxDownloads, setMaxDownloads] = useState<number>(0);
    const [canDownload, setCanDownload] = useState(true);
    const [password, setPassword] = useState('');
    const [useExpiration, setUseExpiration] = useState(true);
    const [useMaxDownloads, setUseMaxDownloads] = useState(false);
    const [usePassword, setUsePassword] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        
        const options: ShareLinkOptions = {
            canDownload,
            expiresInHours: useExpiration ? expiresInHours : undefined,
            maxDownloads: useMaxDownloads && maxDownloads > 0 ? maxDownloads : undefined,
            password: usePassword && password ? password : undefined
        };

        onCreateLink(options);
    };

    return (
        <div className={styles.overlay} onClick={onClose}>
            <div className={styles.modal} onClick={e => e.stopPropagation()}>
                <div className={styles.header}>
                    <h2>🔗 Compartir Documento</h2>
                    <button className={styles.closeButton} onClick={onClose}>✕</button>
                </div>

                <div className={styles.documentInfo}>
                    <span className={styles.icon}>📄</span>
                    <span className={styles.title}>{documentTitle}</span>
                </div>

                <form onSubmit={handleSubmit} className={styles.form}>
                    <div className={styles.section}>
                        <h3>Permisos</h3>
                        <label className={styles.checkbox}>
                            <input
                                type="checkbox"
                                checked={canDownload}
                                onChange={e => setCanDownload(e.target.checked)}
                            />
                            <span>Permitir descargar el archivo</span>
                        </label>
                    </div>

                    <div className={styles.section}>
                        <h3>Expiración</h3>
                        <label className={styles.checkbox}>
                            <input
                                type="checkbox"
                                checked={useExpiration}
                                onChange={e => setUseExpiration(e.target.checked)}
                            />
                            <span>El enlace expira en:</span>
                        </label>
                        {useExpiration && (
                            <div className={styles.inputGroup}>
                                <input
                                    type="number"
                                    min="1"
                                    max="720"
                                    value={expiresInHours}
                                    onChange={e => setExpiresInHours(parseInt(e.target.value))}
                                    className={styles.input}
                                />
                                <span>horas</span>
                            </div>
                        )}
                    </div>

                    <div className={styles.section}>
                        <h3>Límite de Descargas</h3>
                        <label className={styles.checkbox}>
                            <input
                                type="checkbox"
                                checked={useMaxDownloads}
                                onChange={e => setUseMaxDownloads(e.target.checked)}
                            />
                            <span>Máximo de descargas:</span>
                        </label>
                        {useMaxDownloads && (
                            <div className={styles.inputGroup}>
                                <input
                                    type="number"
                                    min="1"
                                    max="1000"
                                    value={maxDownloads}
                                    onChange={e => setMaxDownloads(parseInt(e.target.value))}
                                    className={styles.input}
                                />
                                <span>descargas</span>
                            </div>
                        )}
                    </div>

                    <div className={styles.section}>
                        <h3>Contraseña (Opcional)</h3>
                        <label className={styles.checkbox}>
                            <input
                                type="checkbox"
                                checked={usePassword}
                                onChange={e => setUsePassword(e.target.checked)}
                            />
                            <span>Proteger con contraseña</span>
                        </label>
                        {usePassword && (
                            <input
                                type="text"
                                placeholder="Ingresa una contraseña"
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                className={styles.input}
                                autoComplete="off"
                            />
                        )}
                    </div>

                    <div className={styles.actions}>
                        <button type="button" className={styles.cancelButton} onClick={onClose}>
                            Cancelar
                        </button>
                        <button type="submit" className={styles.submitButton}>
                            Crear Enlace
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ShareLinkModal;
