import React from 'react';
import styles from './ColorPickerModal.module.css';

interface ColorPickerModalProps {
    onSelectColor: (color: string | null) => void;
    onClose: () => void;
}

const PASTEL_COLORS = [
    { name: 'Lavanda', color: '#E6E6FA' },
    { name: 'Rosa', color: '#FFD1DC' },
    { name: 'Melocotón', color: '#FFDAB9' },
    { name: 'Menta', color: '#98FF98' },
    { name: 'Azul cielo', color: '#B0E0E6' },
    { name: 'Lila', color: '#DDA0DD' },
    { name: 'Amarillo', color: '#FFFACD' },
    { name: 'Verde', color: '#D0F0C0' },
    { name: 'Coral', color: '#F88379' },
    { name: 'Azul', color: '#AEC6CF' },
    { name: 'Naranja', color: '#FFB347' },
    { name: 'Violeta', color: '#CFBAF0' },
];

const ColorPickerModal: React.FC<ColorPickerModalProps> = ({ onSelectColor, onClose }) => {
    return (
        <div className={styles.modalOverlay} onClick={onClose}>
            <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
                <div className={styles.modalHeader}>
                    <h3>🎨 Selecciona un Color</h3>
                    <button className={styles.closeButton} onClick={onClose}>×</button>
                </div>
                <div className={styles.modalBody}>
                    <div className={styles.colorGrid}>
                        {PASTEL_COLORS.map((item) => (
                            <button
                                key={item.color}
                                className={styles.colorButton}
                                style={{ backgroundColor: item.color }}
                                onClick={() => onSelectColor(item.color)}
                                title={item.name}
                            >
                                <span className={styles.colorName}>{item.name}</span>
                            </button>
                        ))}
                    </div>
                    <button
                        className={styles.removeColorButton}
                        onClick={() => onSelectColor(null)}
                    >
                        ❌ Quitar Color
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ColorPickerModal;
