import React, { useEffect, useRef } from 'react';
import styles from './ContextMenu.module.css';

interface ContextMenuOption {
    label: string;
    icon: string;
    onClick: () => void;
    color?: string;
    divider?: boolean;
}

interface ContextMenuProps {
    x: number;
    y: number;
    options: ContextMenuOption[];
    onClose: () => void;
}

const ContextMenu: React.FC<ContextMenuProps> = ({ x, y, options, onClose }) => {
    const menuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: any) => {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                onClose();
            }
        };

        const handleScroll = () => {
            onClose();
        };

        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('wheel', handleScroll);
        document.addEventListener('contextmenu', handleClickOutside);

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('wheel', handleScroll);
            document.removeEventListener('contextmenu', handleClickOutside);
        };
    }, [onClose]);

    // Ajustar posición si el menú se sale de la pantalla
    useEffect(() => {
        if (menuRef.current) {
            const rect = menuRef.current.getBoundingClientRect();
            const viewportWidth = window.innerWidth;
            const viewportHeight = window.innerHeight;

            let adjustedX = x;
            let adjustedY = y;

            if (rect.right > viewportWidth) {
                adjustedX = viewportWidth - rect.width - 10;
            }

            if (rect.bottom > viewportHeight) {
                adjustedY = viewportHeight - rect.height - 10;
            }

            menuRef.current.style.left = `${adjustedX}px`;
            menuRef.current.style.top = `${adjustedY}px`;
        }
    }, [x, y]);

    return (
        <div 
            ref={menuRef}
            className={styles.contextMenu}
            style={{ left: x, top: y }}
        >
            {options.map((option, index) => (
                <React.Fragment key={index}>
                    {option.divider && <div className={styles.divider} />}
                    <button
                        className={styles.menuOption}
                        onClick={() => {
                            option.onClick();
                            onClose();
                        }}
                        style={{ color: option.color }}
                    >
                        <span className={styles.icon}>{option.icon}</span>
                        <span className={styles.label}>{option.label}</span>
                    </button>
                </React.Fragment>
            ))}
        </div>
    );
};

export default ContextMenu;
