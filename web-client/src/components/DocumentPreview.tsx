import React from 'react';
import styles from './DocumentPreview.module.css';
import { getPreviewUrl } from '../services/api';

interface DocumentPreviewProps {
    document: any;
    onClose: () => void;
}

const DocumentPreview: React.FC<DocumentPreviewProps> = ({ document, onClose }) => {
    const previewUrl = getPreviewUrl(document.storageId);
    const isImage = document.mimeType?.startsWith('image/');
    const isPDF = document.mimeType === 'application/pdf';
    const isText = document.mimeType?.startsWith('text/');
    const canPreview = isImage || isPDF || isText;

    const handleDownload = () => {
        const link = document.createElement('a');
        link.href = previewUrl.replace('/preview', '');
        link.download = document.fileName;
        link.click();
    };

    return (
        <div className={styles.overlay} onClick={onClose}>
            <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
                <div className={styles.header}>
                    <div className={styles.headerInfo}>
                        <h2 className={styles.title}>{document.title}</h2>
                        <p className={styles.fileName}>{document.fileName}</p>
                    </div>
                    <div className={styles.headerActions}>
                        <button className={styles.downloadButton} onClick={handleDownload}>
                            ⬇️ Descargar
                        </button>
                        <button className={styles.closeButton} onClick={onClose}>
                            ✕
                        </button>
                    </div>
                </div>

                <div className={styles.content}>
                    {!canPreview && (
                        <div className={styles.noPreview}>
                            <div className={styles.noPreviewIcon}>📄</div>
                            <p className={styles.noPreviewText}>
                                No se puede mostrar vista previa de este tipo de archivo
                            </p>
                            <p className={styles.noPreviewSubtext}>
                                Tipo: {document.mimeType}
                            </p>
                            <button className={styles.downloadButtonLarge} onClick={handleDownload}>
                                ⬇️ Descargar archivo
                            </button>
                        </div>
                    )}

                    {isImage && (
                        <div className={styles.imageContainer}>
                            <img 
                                src={previewUrl} 
                                alt={document.title}
                                className={styles.image}
                            />
                        </div>
                    )}

                    {isPDF && (
                        <iframe
                            src={previewUrl}
                            className={styles.iframe}
                            title={document.title}
                        />
                    )}

                    {isText && !isPDF && (
                        <iframe
                            src={previewUrl}
                            className={styles.iframe}
                            title={document.title}
                        />
                    )}
                </div>

                <div className={styles.footer}>
                    <div className={styles.metadata}>
                        <span>📏 {formatFileSize(document.fileSize)}</span>
                        <span>📅 {new Date(document.createdAt).toLocaleDateString()}</span>
                        {document.description && <span>📝 {document.description}</span>}
                    </div>
                </div>
            </div>
        </div>
    );
};

const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    if (bytes < 1024 * 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
    return (bytes / (1024 * 1024 * 1024)).toFixed(2) + ' GB';
};

export default DocumentPreview;
