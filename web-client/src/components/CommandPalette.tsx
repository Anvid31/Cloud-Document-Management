import React, { useEffect, useState, useRef } from 'react';
import styles from './CommandPalette.module.css';

interface Command {
    id: string;
    label: string;
    icon: string;
    keywords: string[];
    action: () => void;
    category?: string;
}

interface CommandPaletteProps {
    isOpen: boolean;
    onClose: () => void;
    commands: Command[];
}

const CommandPalette: React.FC<CommandPaletteProps> = ({ isOpen, onClose, commands }) => {
    const [search, setSearch] = useState('');
    const [selectedIndex, setSelectedIndex] = useState(0);
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (isOpen && inputRef.current) {
            inputRef.current.focus();
        }
    }, [isOpen]);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (!isOpen) {
                if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
                    e.preventDefault();
                }
                return;
            }

            switch (e.key) {
                case 'Escape':
                    onClose();
                    break;
                case 'ArrowDown':
                    e.preventDefault();
                    setSelectedIndex(prev => 
                        prev < filteredCommands.length - 1 ? prev + 1 : prev
                    );
                    break;
                case 'ArrowUp':
                    e.preventDefault();
                    setSelectedIndex(prev => prev > 0 ? prev - 1 : prev);
                    break;
                case 'Enter':
                    e.preventDefault();
                    if (filteredCommands[selectedIndex]) {
                        filteredCommands[selectedIndex].action();
                        onClose();
                        setSearch('');
                        setSelectedIndex(0);
                    }
                    break;
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, selectedIndex, onClose]);

    const filteredCommands = commands.filter(cmd => {
        const searchLower = search.toLowerCase();
        return (
            cmd.label.toLowerCase().includes(searchLower) ||
            cmd.keywords.some(k => k.toLowerCase().includes(searchLower)) ||
            cmd.category?.toLowerCase().includes(searchLower)
        );
    });

    useEffect(() => {
        setSelectedIndex(0);
    }, [search]);

    if (!isOpen) return null;

    const groupedCommands: Record<string, Command[]> = filteredCommands.reduce((acc: any, cmd) => {
        const category = cmd.category || 'General';
        if (!acc[category]) acc[category] = [];
        acc[category].push(cmd);
        return acc;
    }, {});

    return (
        <div className={styles.overlay} onClick={onClose}>
            <div className={styles.palette} onClick={e => e.stopPropagation()}>
                <div className={styles.searchContainer}>
                    <span className={styles.searchIcon}>🔍</span>
                    <input
                        ref={inputRef}
                        type="text"
                        className={styles.searchInput}
                        placeholder="Escribe un comando o busca..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />
                    <kbd className={styles.kbd}>ESC</kbd>
                </div>

                <div className={styles.commandsList}>
                    {Object.entries(groupedCommands).map(([category, cmds]) => (
                        <div key={category} className={styles.category}>
                            <div className={styles.categoryTitle}>{category}</div>
                            {cmds.map((cmd, index) => {
                                const globalIndex = filteredCommands.indexOf(cmd);
                                return (
                                    <div
                                        key={cmd.id}
                                        className={`${styles.commandItem} ${
                                            globalIndex === selectedIndex ? styles.selected : ''
                                        }`}
                                        onClick={() => {
                                            cmd.action();
                                            onClose();
                                            setSearch('');
                                        }}
                                        onMouseEnter={() => setSelectedIndex(globalIndex)}
                                    >
                                        <span className={styles.commandIcon}>{cmd.icon}</span>
                                        <span className={styles.commandLabel}>{cmd.label}</span>
                                        {globalIndex === selectedIndex && (
                                            <kbd className={styles.enterKbd}>↵</kbd>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    ))}

                    {filteredCommands.length === 0 && (
                        <div className={styles.noResults}>
                            <span className={styles.noResultsIcon}>🔍</span>
                            <p>No se encontraron comandos</p>
                            <small>Intenta con otra búsqueda</small>
                        </div>
                    )}
                </div>

                <div className={styles.footer}>
                    <div className={styles.hint}>
                        <kbd>↑</kbd> <kbd>↓</kbd> navegar
                    </div>
                    <div className={styles.hint}>
                        <kbd>↵</kbd> ejecutar
                    </div>
                    <div className={styles.hint}>
                        <kbd>ESC</kbd> cerrar
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CommandPalette;
