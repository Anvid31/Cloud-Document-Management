import React, { useState } from 'react';
import styles from './GamificationPanel.module.css';

interface Achievement {
    id: string;
    name: string;
    description: string;
    icon: string;
    unlocked: boolean;
    progress?: number;
    maxProgress?: number;
}

interface UserStats {
    level: number;
    xp: number;
    xpToNextLevel: number;
    totalPoints: number;
    streak: number;
}

const GamificationPanel: React.FC = () => {
    const [userStats] = useState<UserStats>({
        level: 5,
        xp: 3250,
        xpToNextLevel: 5000,
        totalPoints: 12450,
        streak: 7
    });

    const [achievements] = useState<Achievement[]>([
        {
            id: '1',
            name: 'Primer Documento',
            description: 'Sube tu primer documento',
            icon: '📄',
            unlocked: true
        },
        {
            id: '2',
            name: 'Organizador Pro',
            description: 'Crea 10 carpetas',
            icon: '📁',
            unlocked: true,
            progress: 10,
            maxProgress: 10
        },
        {
            id: '3',
            name: 'Racha de Fuego',
            description: 'Mantén 7 días de actividad',
            icon: '🔥',
            unlocked: true,
            progress: 7,
            maxProgress: 7
        },
        {
            id: '4',
            name: 'Colaborador Activo',
            description: 'Comparte 20 documentos',
            icon: '🤝',
            unlocked: false,
            progress: 12,
            maxProgress: 20
        },
        {
            id: '5',
            name: 'Maestro de Archivos',
            description: 'Sube 100 documentos',
            icon: '🏆',
            unlocked: false,
            progress: 45,
            maxProgress: 100
        },
        {
            id: '6',
            name: 'Velocista',
            description: 'Sube 5 docs en menos de 1 minuto',
            icon: '⚡',
            unlocked: false,
            progress: 0,
            maxProgress: 5
        }
    ]);

    const xpPercentage = (userStats.xp / userStats.xpToNextLevel) * 100;

    return (
        <div className={styles.gamificationContainer}>
            <div className={styles.header}>
                <h2 className={styles.title}>🎮 Gamificación</h2>
                <p className={styles.subtitle}>Desbloquea logros y sube de nivel</p>
            </div>

            {/* User Level Card */}
            <div className={styles.levelCard}>
                <div className={styles.levelBadge}>
                    <div className={styles.levelNumber}>{userStats.level}</div>
                    <div className={styles.levelLabel}>Nivel</div>
                </div>
                <div className={styles.levelInfo}>
                    <div className={styles.levelHeader}>
                        <span className={styles.levelTitle}>Nivel {userStats.level}</span>
                        <span className={styles.levelXp}>
                            {userStats.xp.toLocaleString()} / {userStats.xpToNextLevel.toLocaleString()} XP
                        </span>
                    </div>
                    <div className={styles.xpBar}>
                        <div 
                            className={styles.xpFill}
                            style={{ width: `${xpPercentage}%` }}
                        />
                    </div>
                </div>
            </div>

            {/* Stats Row */}
            <div className={styles.statsRow}>
                <div className={styles.statBox}>
                    <div className={styles.statIcon}>⭐</div>
                    <div className={styles.statValue}>{userStats.totalPoints.toLocaleString()}</div>
                    <div className={styles.statLabel}>Puntos Totales</div>
                </div>
                <div className={styles.statBox}>
                    <div className={styles.statIcon}>🔥</div>
                    <div className={styles.statValue}>{userStats.streak} días</div>
                    <div className={styles.statLabel}>Racha Activa</div>
                </div>
            </div>

            {/* Achievements Section */}
            <div className={styles.achievementsSection}>
                <h3 className={styles.sectionTitle}>🏆 Logros</h3>
                <div className={styles.achievementsList}>
                    {achievements.map(achievement => (
                        <div 
                            key={achievement.id}
                            className={`${styles.achievementCard} ${achievement.unlocked ? styles.unlocked : styles.locked}`}
                        >
                            <div className={styles.achievementIcon}>
                                {achievement.icon}
                            </div>
                            <div className={styles.achievementInfo}>
                                <div className={styles.achievementName}>{achievement.name}</div>
                                <div className={styles.achievementDesc}>{achievement.description}</div>
                                {!achievement.unlocked && achievement.progress !== undefined && (
                                    <div className={styles.achievementProgress}>
                                        <div className={styles.progressBarSmall}>
                                            <div 
                                                className={styles.progressFillSmall}
                                                style={{ 
                                                    width: `${(achievement.progress / (achievement.maxProgress || 1)) * 100}%` 
                                                }}
                                            />
                                        </div>
                                        <span className={styles.progressText}>
                                            {achievement.progress} / {achievement.maxProgress}
                                        </span>
                                    </div>
                                )}
                            </div>
                            {achievement.unlocked && (
                                <div className={styles.unlockedBadge}>✓</div>
                            )}
                        </div>
                    ))}
                </div>
            </div>

            {/* Points Info */}
            <div className={styles.pointsInfo}>
                <h4 className={styles.pointsTitle}>💰 Gana Puntos</h4>
                <div className={styles.pointsList}>
                    <div className={styles.pointItem}>
                        <span>Subir documento</span>
                        <span className={styles.pointValue}>+50 XP</span>
                    </div>
                    <div className={styles.pointItem}>
                        <span>Crear carpeta</span>
                        <span className={styles.pointValue}>+25 XP</span>
                    </div>
                    <div className={styles.pointItem}>
                        <span>Compartir archivo</span>
                        <span className={styles.pointValue}>+30 XP</span>
                    </div>
                    <div className={styles.pointItem}>
                        <span>Mantener racha diaria</span>
                        <span className={styles.pointValue}>+100 XP</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default GamificationPanel;
