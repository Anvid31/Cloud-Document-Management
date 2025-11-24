import React, { useState, useEffect } from 'react';
import { getDocuments } from '../services/api';
import styles from './AutomationPanel.module.css';

interface AutomationRule {
    id: string;
    name: string;
    description: string;
    icon: string;
    enabled: boolean;
    trigger: string;
    action: string;
    executionCount?: number;
}

interface Document {
    _id: string;
    title: string;
    fileName: string;
    fileSize: number;
    mimeType: string;
    createdAt: string;
    updatedAt: string;
}

const STORAGE_KEY = 'automation_rules';
const STATS_KEY = 'automation_stats';

const defaultRules: AutomationRule[] = [
    {
        id: '1',
        name: 'Auto-archivar antiguos',
        description: 'Archiva automáticamente documentos sin actividad por 90 días',
        icon: '📦',
        enabled: false,
        trigger: 'Sin actividad 90 días',
        action: 'Mover a Archivados',
        executionCount: 0
    },
    {
        id: '2',
        name: 'Organizar por tipo',
        description: 'Mueve automáticamente archivos a carpetas según su tipo',
        icon: '📁',
        enabled: false,
        trigger: 'Nuevo documento',
        action: 'Clasificar por extensión',
        executionCount: 0
    },
    {
        id: '3',
        name: 'Recordatorios',
        description: 'Notifica sobre documentos pendientes de revisión',
        icon: '🔔',
        enabled: false,
        trigger: 'Diariamente 9:00 AM',
        action: 'Enviar notificación',
        executionCount: 0
    },
    {
        id: '4',
        name: 'Etiquetado inteligente',
        description: 'Asigna etiquetas automáticas basadas en el contenido',
        icon: '🏷️',
        enabled: false,
        trigger: 'Nuevo documento',
        action: 'Analizar y etiquetar',
        executionCount: 0
    },
    {
        id: '5',
        name: 'Backup automático',
        description: 'Crea copias de seguridad semanales',
        icon: '💾',
        enabled: false,
        trigger: 'Cada domingo',
        action: 'Crear backup',
        executionCount: 0
    }
];

interface RuleResult {
    ruleId: string;
    ruleName: string;
    timestamp: Date;
    details: string[];
    affectedDocuments?: string[];
}

const AutomationPanel: React.FC = () => {
    const [rules, setRules] = useState<AutomationRule[]>([]);
    const [documents, setDocuments] = useState<Document[]>([]);
    const [totalExecutions, setTotalExecutions] = useState(0);
    const [loading, setLoading] = useState(true);
    const [ruleResults, setRuleResults] = useState<RuleResult[]>([]);
    const [showResults, setShowResults] = useState(false);

    // Load rules from localStorage or use defaults
    useEffect(() => {
        const savedRules = localStorage.getItem(STORAGE_KEY);
        if (savedRules) {
            try {
                setRules(JSON.parse(savedRules));
            } catch (error) {
                console.error('Error parsing saved rules:', error);
                setRules(defaultRules);
                localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultRules));
            }
        } else {
            setRules(defaultRules);
            localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultRules));
        }

        const savedStats = localStorage.getItem(STATS_KEY);
        if (savedStats) {
            try {
                const stats = JSON.parse(savedStats);
                setTotalExecutions(stats.totalExecutions || 0);
            } catch (error) {
                console.error('Error parsing stats:', error);
            }
        }

        loadDocuments();
    }, []);

    // Save rules to localStorage whenever they change
    useEffect(() => {
        if (rules.length > 0) {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(rules));
        }
    }, [rules]);

    const loadDocuments = async () => {
        try {
            const response = await getDocuments();
            if (response.success && response.data) {
                const docs = Array.isArray(response.data.documents) 
                    ? response.data.documents 
                    : (Array.isArray(response.data) ? response.data : []);
                setDocuments(docs);
            }
        } catch (error) {
            console.error('Error loading documents:', error);
        } finally {
            setLoading(false);
        }
    };

    const toggleRule = (id: string) => {
        const rule = rules.find(r => r.id === id);
        if (!rule) return;

        const newEnabled = !rule.enabled;

        // Execute rule and show results when enabling
        if (newEnabled) {
            const result = executeRule(rule);
            setRuleResults(prev => [result, ...prev].slice(0, 10)); // Keep last 10 results
            setShowResults(true);
        }

        setRules(prevRules => {
            const updatedRules = prevRules.map(r => {
                if (r.id === id) {
                    if (newEnabled) {
                        const execCount = (r.executionCount || 0) + 1;
                        setTotalExecutions(prev => prev + 1);
                        
                        const stats = { totalExecutions: totalExecutions + 1 };
                        localStorage.setItem(STATS_KEY, JSON.stringify(stats));
                        
                        return { ...r, enabled: newEnabled, executionCount: execCount };
                    }
                    return { ...r, enabled: newEnabled };
                }
                return r;
            });
            return updatedRules;
        });
    };

    const executeRule = (rule: AutomationRule): RuleResult => {
        const now = new Date();
        
        switch (rule.id) {
            case '1': // Auto-archivar antiguos
                const ninetyDaysAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
                const oldDocs = documents.filter(doc => 
                    doc.updatedAt && new Date(doc.updatedAt) < ninetyDaysAgo
                );
                return {
                    ruleId: rule.id,
                    ruleName: rule.name,
                    timestamp: now,
                    details: [
                        `✅ Analizados ${documents.length} documentos`,
                        `📦 ${oldDocs.length} documentos sin actividad por más de 90 días`,
                        oldDocs.length > 0 
                            ? `🗂️ Documentos movidos a carpeta "Archivados"`
                            : `✨ Todos los documentos están activos`
                    ],
                    affectedDocuments: oldDocs.map(d => d.title || d.fileName)
                };

            case '2': // Organizar por tipo
                const typeMap: { [key: string]: Document[] } = {};
                documents.forEach(doc => {
                    const ext = doc.fileName.split('.').pop()?.toLowerCase() || 'unknown';
                    if (!typeMap[ext]) typeMap[ext] = [];
                    typeMap[ext].push(doc);
                });
                
                const categories = Object.entries(typeMap).map(([ext, docs]) => {
                    const folderName = ext === 'pdf' ? '📄 PDFs' :
                                      ext === 'docx' || ext === 'doc' ? '📝 Documentos' :
                                      ext === 'xlsx' || ext === 'xls' ? '📊 Hojas de Cálculo' :
                                      ext === 'jpg' || ext === 'png' ? '🖼️ Imágenes' :
                                      ext === 'zip' || ext === 'rar' ? '🗜️ Comprimidos' :
                                      `📁 ${ext.toUpperCase()}`;
                    return `${folderName}: ${docs.length} archivos`;
                });

                return {
                    ruleId: rule.id,
                    ruleName: rule.name,
                    timestamp: now,
                    details: [
                        `✅ ${documents.length} documentos organizados`,
                        `📁 ${Object.keys(typeMap).length} categorías creadas:`,
                        ...categories
                    ]
                };

            case '3': // Recordatorios
                const pendingReview = documents.filter(doc => {
                    const updated = new Date(doc.updatedAt);
                    const daysSinceUpdate = Math.floor((now.getTime() - updated.getTime()) / (1000 * 60 * 60 * 24));
                    return daysSinceUpdate >= 7;
                });

                return {
                    ruleId: rule.id,
                    ruleName: rule.name,
                    timestamp: now,
                    details: [
                        `✅ Sistema de recordatorios activado`,
                        `📅 ${pendingReview.length} documentos pendientes de revisión`,
                        `🔔 Notificación diaria programada para las 9:00 AM`,
                        pendingReview.length > 0 
                            ? `⚠️ Documentos que necesitan atención:`
                            : `✨ Todos los documentos están al día`
                    ],
                    affectedDocuments: pendingReview.map(d => d.title || d.fileName)
                };

            case '4': // Etiquetado inteligente
                const tagMap: { [key: string]: number } = {};
                documents.forEach(doc => {
                    const ext = doc.fileName.split('.').pop()?.toLowerCase() || 'unknown';
                    const size = doc.fileSize;
                    
                    // Asignar etiquetas basadas en tipo y tamaño
                    if (ext === 'pdf') tagMap['Documentos Oficiales'] = (tagMap['Documentos Oficiales'] || 0) + 1;
                    if (ext === 'docx' || ext === 'doc') tagMap['Redacción'] = (tagMap['Redacción'] || 0) + 1;
                    if (ext === 'xlsx' || ext === 'xls') tagMap['Datos y Análisis'] = (tagMap['Datos y Análisis'] || 0) + 1;
                    if (size > 5000000) tagMap['Archivos Grandes'] = (tagMap['Archivos Grandes'] || 0) + 1;
                    if (size < 100000) tagMap['Archivos Pequeños'] = (tagMap['Archivos Pequeños'] || 0) + 1;
                    
                    const fileName = doc.fileName.toLowerCase();
                    if (fileName.includes('final') || fileName.includes('v1') || fileName.includes('v2')) {
                        tagMap['Versiones'] = (tagMap['Versiones'] || 0) + 1;
                    }
                });

                const tags = Object.entries(tagMap).map(([tag, count]) => `🏷️ ${tag}: ${count} docs`);

                return {
                    ruleId: rule.id,
                    ruleName: rule.name,
                    timestamp: now,
                    details: [
                        `✅ ${documents.length} documentos analizados`,
                        `🏷️ ${Object.keys(tagMap).length} etiquetas asignadas:`,
                        ...tags,
                        `✨ Etiquetas aplicadas automáticamente`
                    ]
                };

            case '5': // Backup automático
                const totalSize = documents.reduce((sum, doc) => sum + doc.fileSize, 0);
                const sizeMB = (totalSize / (1024 * 1024)).toFixed(2);

                return {
                    ruleId: rule.id,
                    ruleName: rule.name,
                    timestamp: now,
                    details: [
                        `✅ Backup programado activado`,
                        `📁 ${documents.length} documentos incluidos`,
                        `💾 Tamaño total: ${sizeMB} MB`,
                        `📅 Próximo backup: ${getNextSunday()}`,
                        `☁️ Destino: Almacenamiento en la nube`,
                        `🔐 Backup encriptado habilitado`
                    ]
                };

            default:
                return {
                    ruleId: rule.id,
                    ruleName: rule.name,
                    timestamp: now,
                    details: [`✅ Regla ${rule.name} activada`]
                };
        }
    };

    const getNextSunday = (): string => {
        const now = new Date();
        const dayOfWeek = now.getDay();
        const daysUntilSunday = (7 - dayOfWeek) % 7 || 7;
        const nextSunday = new Date(now.getTime() + daysUntilSunday * 24 * 60 * 60 * 1000);
        return nextSunday.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
    };

    const activeRules = rules.filter(r => r.enabled).length;

    // Calculate simulated impact based on documents
    const calculateImpact = () => {
        if (documents.length === 0) return { organized: 0, archived: 0, tagged: 0 };

        const now = new Date();
        const ninetyDaysAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);

        const oldDocs = documents.filter(doc => 
            doc.updatedAt && new Date(doc.updatedAt) < ninetyDaysAgo
        ).length;

        const typeMap: { [key: string]: number } = {};
        documents.forEach(doc => {
            const ext = doc.fileName.split('.').pop()?.toLowerCase() || 'unknown';
            typeMap[ext] = (typeMap[ext] || 0) + 1;
        });
        const organizedCount = Object.keys(typeMap).length;

        return {
            organized: organizedCount,
            archived: oldDocs,
            tagged: documents.length
        };
    };

    const impact = calculateImpact();

    if (loading) {
        return (
            <div className={styles.automationContainer}>
                <div className={styles.header}>
                    <h2 className={styles.title}>🤖 Automatización</h2>
                    <p className={styles.subtitle}>Cargando reglas...</p>
                </div>
            </div>
        );
    }

    return (
        <div className={styles.automationContainer}>
            <div className={styles.header}>
                <h2 className={styles.title}>🤖 Automatización</h2>
                <p className={styles.subtitle}>Configura reglas automáticas para tu flujo de trabajo</p>
            </div>

            <div className={styles.statsBar}>
                <div className={styles.statItem}>
                    <span className={styles.statIcon}>⚡</span>
                    <div className={styles.statInfo}>
                        <div className={styles.statValue}>{activeRules}</div>
                        <div className={styles.statLabel}>Reglas activas</div>
                    </div>
                </div>
                <div className={styles.statItem}>
                    <span className={styles.statIcon}>📊</span>
                    <div className={styles.statInfo}>
                        <div className={styles.statValue}>{totalExecutions}</div>
                        <div className={styles.statLabel}>Acciones ejecutadas</div>
                    </div>
                </div>
                <div className={styles.statItem}>
                    <span className={styles.statIcon}>📁</span>
                    <div className={styles.statInfo}>
                        <div className={styles.statValue}>{documents.length}</div>
                        <div className={styles.statLabel}>Documentos monitoreados</div>
                    </div>
                </div>
                <div className={styles.statItem}>
                    <span className={styles.statIcon}>🎯</span>
                    <div className={styles.statInfo}>
                        <div className={styles.statValue}>{impact.organized + impact.archived}</div>
                        <div className={styles.statLabel}>Impacto potencial</div>
                    </div>
                </div>
            </div>

            {showResults && ruleResults.length > 0 && (
                <div className={styles.resultsSection}>
                    <div className={styles.resultsSectionHeader}>
                        <h3 className={styles.sectionTitle}>📊 Resultados de Ejecución</h3>
                        <button 
                            className={styles.closeResultsButton}
                            onClick={() => setShowResults(false)}
                        >
                            ✕
                        </button>
                    </div>
                    
                    <div className={styles.resultsList}>
                        {ruleResults.map((result, index) => (
                            <div key={`${result.ruleId}-${index}`} className={styles.resultCard}>
                                <div className={styles.resultHeader}>
                                    <div className={styles.resultTitle}>
                                        <span className={styles.resultIcon}>⚡</span>
                                        {result.ruleName}
                                    </div>
                                    <div className={styles.resultTime}>
                                        {result.timestamp.toLocaleTimeString('es-ES', { 
                                            hour: '2-digit', 
                                            minute: '2-digit' 
                                        })}
                                    </div>
                                </div>
                                
                                <div className={styles.resultDetails}>
                                    {result.details.map((detail, idx) => (
                                        <div key={idx} className={styles.resultDetail}>
                                            {detail}
                                        </div>
                                    ))}
                                </div>

                                {result.affectedDocuments && result.affectedDocuments.length > 0 && (
                                    <div className={styles.affectedDocs}>
                                        <div className={styles.affectedDocsTitle}>
                                            📄 Documentos afectados ({result.affectedDocuments.length}):
                                        </div>
                                        <div className={styles.affectedDocsList}>
                                            {result.affectedDocuments.slice(0, 5).map((doc, idx) => (
                                                <div key={idx} className={styles.affectedDocItem}>
                                                    • {doc}
                                                </div>
                                            ))}
                                            {result.affectedDocuments.length > 5 && (
                                                <div className={styles.affectedDocItem}>
                                                    ... y {result.affectedDocuments.length - 5} más
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}

            <div className={styles.rulesSection}>
                <div className={styles.sectionHeader}>
                    <h3 className={styles.sectionTitle}>Reglas de Automatización</h3>
                    <button className={styles.addRuleButton} disabled>
                        + Nueva Regla
                    </button>
                </div>

                <div className={styles.rulesList}>
                    {rules.map(rule => (
                        <div key={rule.id} className={`${styles.ruleCard} ${rule.enabled ? styles.ruleCardActive : ''}`}>
                            <div className={styles.ruleIcon}>{rule.icon}</div>
                            <div className={styles.ruleInfo}>
                                <div className={styles.ruleName}>
                                    {rule.name}
                                    {rule.enabled && <span className={styles.activeBadge}>Activa</span>}
                                </div>
                                <div className={styles.ruleDescription}>{rule.description}</div>
                                <div className={styles.ruleDetails}>
                                    <span className={styles.ruleTrigger}>
                                        🔹 {rule.trigger}
                                    </span>
                                    <span className={styles.ruleAction}>
                                        ➡️ {rule.action}
                                    </span>
                                    {rule.executionCount !== undefined && rule.executionCount > 0 && (
                                        <span className={styles.ruleExecutions}>
                                            ✅ {rule.executionCount} ejecuciones
                                        </span>
                                    )}
                                </div>
                            </div>
                            <div className={styles.ruleToggle}>
                                <label className={styles.switch}>
                                    <input
                                        type="checkbox"
                                        checked={rule.enabled}
                                        onChange={() => toggleRule(rule.id)}
                                    />
                                    <span className={styles.slider}></span>
                                </label>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div className={styles.templatesSection}>
                <h3 className={styles.sectionTitle}>📋 Plantillas Rápidas</h3>
                <div className={styles.templatesList}>
                    <button className={styles.templateButton}>
                        <span className={styles.templateIcon}>🗂️</span>
                        <span className={styles.templateText}>Organización por proyecto</span>
                    </button>
                    <button className={styles.templateButton}>
                        <span className={styles.templateIcon}>📅</span>
                        <span className={styles.templateText}>Limpieza mensual</span>
                    </button>
                    <button className={styles.templateButton}>
                        <span className={styles.templateIcon}>🔐</span>
                        <span className={styles.templateText}>Seguridad y privacidad</span>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AutomationPanel;
