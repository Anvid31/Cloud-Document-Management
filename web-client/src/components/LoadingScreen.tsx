import React from 'react';
import styles from './LoadingScreen.module.css';

interface LoadingScreenProps {
  message?: string;
}

const LoadingScreen: React.FC<LoadingScreenProps> = ({ message = 'Cargando...' }) => {
  return (
    <div className={styles.loadingContainer}>
      <div className={styles.loadingContent}>
        {/* Logo animado */}
        <div className={styles.logoContainer}>
          <div className={styles.logoCircle}>
            <div className={styles.logoInner}>📁</div>
          </div>
          <div className={styles.orbitRing}></div>
          <div className={styles.orbitRing} style={{ animationDelay: '0.5s' }}></div>
        </div>

        {/* Barra de progreso */}
        <div className={styles.progressBar}>
          <div className={styles.progressFill}></div>
        </div>

        {/* Mensaje */}
        <p className={styles.loadingMessage}>{message}</p>

        {/* Partículas flotantes */}
        <div className={styles.particles}>
          {[...Array(12)].map((_, i) => (
            <div
              key={i}
              className={styles.particle}
              style={{
                left: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 3}s`,
                animationDuration: `${3 + Math.random() * 4}s`
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default LoadingScreen;
