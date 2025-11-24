import { useState, useEffect, useRef } from 'react';
import { useHistory } from 'react-router-dom';
import DocumentList from '../components/DocumentList';
import FolderTree from '../components/FolderTree';
import CommandPalette from '../components/CommandPalette';
import AnimatedBackground from '../components/AnimatedBackground';
import SectionDivider from '../components/SectionDivider';
import ProductivityDashboard from '../components/ProductivityDashboard';
import TextEditor from '../components/TextEditor';
import AutomationPanel from '../components/AutomationPanel';
import AIAssistant from '../components/AIAssistant';
import { uploadDocument, getStats } from '../services/api';
import { useTheme } from '../contexts/ThemeContext';
import styles from './Dashboard.module.css';

interface Stats {
    totalDocuments: number;
    activeDocuments: number;
    pendingDocuments: number;
    archivedDocuments: number;
    totalStorage: number;
}

const Dashboard = () => {
    const [user, setUser] = useState<any>(null);
    const [uploading, setUploading] = useState(false);
    const [uploadError, setUploadError] = useState<string | null>(null);
    const [uploadSuccess, setUploadSuccess] = useState(false);
    const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
    const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
    const [activeTab, setActiveTab] = useState<'documents' | 'productivity' | 'automation' | 'ai' | 'editor'>('documents');
    const { theme, toggleTheme } = useTheme();
    const [stats, setStats] = useState<Stats>({
        totalDocuments: 0,
        activeDocuments: 0,
        pendingDocuments: 0,
        archivedDocuments: 0,
        totalStorage: 0
    });
    const fileInputRef = useRef<HTMLInputElement>(null);
    const history = useHistory();

    useEffect(() => {
        const token = localStorage.getItem('token');
        const userData = localStorage.getItem('user');
        
        if (!token || !userData || userData === 'undefined' || userData === 'null') {
            localStorage.clear();
            history.push('/');
            return;
        }
        
        try {
            const parsedUser = JSON.parse(userData);
            setUser(parsedUser);
            
            // Cargar estadísticas
            loadStats();
        } catch (error) {
            console.error('Error parsing user data:', error);
            localStorage.clear();
            history.push('/');
        }

        // Atajo de teclado para Command Palette
        const handleKeyDown = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
                e.preventDefault();
                setCommandPaletteOpen(true);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [history]);

    const loadStats = async () => {
        try {
            const response = await getStats();
            if (response.success && response.data) {
                setStats(response.data);
            }
        } catch (error) {
            console.error('Error loading stats:', error);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        history.push('/');
    };

    const handleFileSelect = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (!files || files.length === 0) return;

        const file = files[0];
        await uploadFile(file);
    };

    const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();

        const files = e.dataTransfer.files;
        if (files && files.length > 0) {
            await uploadFile(files[0]);
        }
    };

    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
    };

    const uploadFile = async (file: File) => {
        setUploading(true);
        setUploadError(null);
        setUploadSuccess(false);

        try {
            // Crear FormData con el archivo
            const formData = new FormData();
            formData.append('file', file);
            formData.append('title', file.name);
            formData.append('description', `Archivo subido: ${file.name}`);

            await uploadDocument(formData);
            
            setUploadSuccess(true);
            setTimeout(() => setUploadSuccess(false), 3000);
            
            // Recargar la página para mostrar el nuevo documento
            window.location.reload();
        } catch (error) {
            setUploadError('Error al subir el archivo');
        } finally {
            setUploading(false);
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        }
    };

    const getUserInitials = (name: string) => {
        return name
            .split(' ')
            .map(n => n[0])
            .join('')
            .toUpperCase()
            .substring(0, 2);
    };

    const formatStorage = (bytes: number): string => {
        if (bytes === 0) return '0 B';
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
        if (bytes < 1024 * 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
        return (bytes / (1024 * 1024 * 1024)).toFixed(2) + ' GB';
    };

    return (
        <div className={styles.dashboardContainer}>
            {/* Fondo animado */}
            <AnimatedBackground />
            
            <header className={styles.header}>
                <div className={styles.headerContent}>
                    <div className={styles.headerLeft}>
                        <div className={styles.logo}>📄</div>
                        <div>
                            <h1 className={styles.headerTitle}>Document Manager</h1>
                            <p className={styles.headerSubtitle}>Gestión de documentos en la nube</p>
                        </div>
                    </div>
                    <div className={styles.headerRight}>
                        {user && (
                            <div className={styles.userInfo}>
                                <div className={styles.userAvatar}>
                                    {getUserInitials(user.name || user.email)}
                                </div>
                                <span className={styles.userName}>{user.name || user.email}</span>
                            </div>
                        )}
                        <button
                            onClick={toggleTheme}
                            className={styles.themeToggle}
                            title={`Cambiar a modo ${theme === 'light' ? 'oscuro' : 'claro'}`}
                        >
                            {theme === 'light' ? '🌙' : '☀️'}
                        </button>
                        <button onClick={handleLogout} className={styles.logoutButton}>
                            Cerrar Sesión
                        </button>
                    </div>
                </div>
            </header>

            <main className={styles.content}>
                {/* Separador decorativo */}
                <SectionDivider type="dots" color="primary" />
                
                <div className={styles.statsGrid}>
                    <div className={styles.statCard}>
                        <div className={styles.statCardHeader}>
                            <div className={`${styles.statIcon} ${styles.statIconPrimary}`}>
                                📁
                            </div>
                        </div>
                        <div className={styles.statValue}>{stats.totalDocuments}</div>
                        <div className={styles.statLabel}>Total Documentos</div>
                    </div>

                    <div className={styles.statCard}>
                        <div className={styles.statCardHeader}>
                            <div className={`${styles.statIcon} ${styles.statIconSuccess}`}>
                                ✅
                            </div>
                        </div>
                        <div className={styles.statValue}>{stats.activeDocuments}</div>
                        <div className={styles.statLabel}>Activos</div>
                    </div>

                    <div className={styles.statCard}>
                        <div className={styles.statCardHeader}>
                            <div className={`${styles.statIcon} ${styles.statIconWarning}`}>
                                ⏱️
                            </div>
                        </div>
                        <div className={styles.statValue}>{stats.pendingDocuments}</div>
                        <div className={styles.statLabel}>Pendientes</div>
                    </div>

                    <div className={styles.statCard}>
                        <div className={styles.statCardHeader}>
                            <div className={`${styles.statIcon} ${styles.statIconPrimary}`}>
                                💾
                            </div>
                        </div>
                        <div className={styles.statValue}>{formatStorage(stats.totalStorage)}</div>
                        <div className={styles.statLabel}>Almacenamiento</div>
                    </div>
                </div>

                {/* Separador geométrico */}
                <SectionDivider type="geometric" color="secondary" />

                <div className={styles.uploadSection}>
                    <input
                        type="file"
                        ref={fileInputRef}
                        style={{ display: 'none' }}
                        onChange={handleFileChange}
                        accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png,.gif,.xls,.xlsx"
                    />
                    <div 
                        className={styles.uploadArea}
                        onDrop={handleDrop}
                        onDragOver={handleDragOver}
                    >
                        <div className={styles.uploadIcon}>☁️</div>
                        <h3 className={styles.uploadTitle}>Sube tus documentos</h3>
                        <p className={styles.uploadSubtitle}>
                            Arrastra y suelta archivos aquí o haz clic para seleccionar
                        </p>
                        {uploadError && (
                            <div style={{ 
                                color: '#ef4444', 
                                marginTop: '10px',
                                padding: '8px',
                                background: '#fee2e2',
                                borderRadius: '6px'
                            }}>
                                ⚠️ {uploadError}
                            </div>
                        )}
                        {uploadSuccess && (
                            <div style={{ 
                                color: '#10b981', 
                                marginTop: '10px',
                                padding: '8px',
                                background: '#d1fae5',
                                borderRadius: '6px'
                            }}>
                                ✅ Archivo subido exitosamente
                            </div>
                        )}
                        <button 
                            className={styles.uploadButton}
                            onClick={handleFileSelect}
                            disabled={uploading}
                        >
                            {uploading ? 'Subiendo...' : 'Seleccionar Archivos'}
                        </button>
                    </div>
                </div>

                {/* Separador de gradiente */}
                <SectionDivider type="gradient" color="accent" />

                {/* Tabs Navigation */}
                <div className={styles.tabsContainer}>
                    <button 
                        className={`${styles.tab} ${activeTab === 'documents' ? styles.activeTab : ''}`}
                        onClick={() => setActiveTab('documents')}
                    >
                        <span className={styles.tabIcon}>📋</span>
                        <span className={styles.tabLabel}>Documentos</span>
                    </button>
                    <button 
                        className={`${styles.tab} ${activeTab === 'editor' ? styles.activeTab : ''}`}
                        onClick={() => setActiveTab('editor')}
                    >
                        <span className={styles.tabIcon}>✏️</span>
                        <span className={styles.tabLabel}>Editor de Texto</span>
                    </button>
                    <button 
                        className={`${styles.tab} ${activeTab === 'productivity' ? styles.activeTab : ''}`}
                        onClick={() => setActiveTab('productivity')}
                    >
                        <span className={styles.tabIcon}>⚡</span>
                        <span className={styles.tabLabel}>Productividad</span>
                    </button>

                    <button 
                        className={`${styles.tab} ${activeTab === 'automation' ? styles.activeTab : ''}`}
                        onClick={() => setActiveTab('automation')}
                    >
                        <span className={styles.tabIcon}>⚙️</span>
                        <span className={styles.tabLabel}>Automatización</span>
                    </button>
                    <button 
                        className={`${styles.tab} ${activeTab === 'ai' ? styles.activeTab : ''}`}
                        onClick={() => setActiveTab('ai')}
                    >
                        <span className={styles.tabIcon}>🤖</span>
                        <span className={styles.tabLabel}>Asistente IA</span>
                    </button>
                </div>

                {/* Documents Section */}
                {activeTab === 'documents' && (
                    <>
                        <div className={styles.sectionHeader}>
                            <h2 className={styles.sectionTitle}>
                                <span>📋</span>
                                Mis Documentos
                            </h2>
                            <div className={styles.headerActions}>
                                <button 
                                    className={styles.commandButton}
                                    onClick={() => setCommandPaletteOpen(true)}
                                    title="Comando Rápido (Ctrl/Cmd + K)"
                                >
                                    ⚡ Comandos
                                </button>
                                <div className={styles.viewToggle}>
                                    <button
                                        className={`${styles.viewButton} ${viewMode === 'grid' ? styles.active : ''}`}
                                        onClick={() => setViewMode('grid')}
                                        title="Vista Grid"
                                    >
                                        ⬛
                                    </button>
                                    <button
                                        className={`${styles.viewButton} ${viewMode === 'list' ? styles.active : ''}`}
                                        onClick={() => setViewMode('list')}
                                        title="Vista Lista"
                                    >
                                        ☰
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div className={styles.documentsLayout}>
                            <aside className={styles.folderSidebar}>
                                <FolderTree 
                                    selectedFolderId={selectedFolderId}
                                    onFolderSelect={setSelectedFolderId}
                                />
                            </aside>
                            <div className={styles.documentsMain}>
                                <DocumentList folderId={selectedFolderId} viewMode={viewMode} />
                            </div>
                        </div>
                    </>
                )}

                {/* Text Editor Section */}
                {activeTab === 'editor' && (
                    <TextEditor />
                )}

                {/* Productivity Section */}
                {activeTab === 'productivity' && (
                    <ProductivityDashboard />
                )}



                {/* Automation Section */}
                {activeTab === 'automation' && (
                    <AutomationPanel />
                )}

                {/* AI Assistant Section */}
                {activeTab === 'ai' && (
                    <AIAssistant />
                )}
            </main>

            <CommandPalette
                isOpen={commandPaletteOpen}
                onClose={() => setCommandPaletteOpen(false)}
                commands={[
                    {
                        id: 'upload',
                        label: 'Subir Documento',
                        icon: '📤',
                        keywords: ['upload', 'subir', 'nuevo', 'archivo'],
                        action: handleFileSelect,
                        category: 'Documentos'
                    },
                    {
                        id: 'grid-view',
                        label: 'Vista Grid',
                        icon: '⬛',
                        keywords: ['vista', 'grid', 'cuadrícula'],
                        action: () => setViewMode('grid'),
                        category: 'Vista'
                    },
                    {
                        id: 'list-view',
                        label: 'Vista Lista',
                        icon: '☰',
                        keywords: ['vista', 'lista', 'list'],
                        action: () => setViewMode('list'),
                        category: 'Vista'
                    },
                    {
                        id: 'all-folder',
                        label: 'Ver Todos los Documentos',
                        icon: '📁',
                        keywords: ['todos', 'all', 'documentos'],
                        action: () => setSelectedFolderId(null),
                        category: 'Navegación'
                    },
                    {
                        id: 'refresh',
                        label: 'Actualizar',
                        icon: '🔄',
                        keywords: ['refresh', 'actualizar', 'reload'],
                        action: () => window.location.reload(),
                        category: 'Sistema'
                    },
                    {
                        id: 'logout',
                        label: 'Cerrar Sesión',
                        icon: '🚪',
                        keywords: ['logout', 'salir', 'cerrar'],
                        action: handleLogout,
                        category: 'Sistema'
                    }
                ]}
            />
        </div>
    );
};

export default Dashboard;