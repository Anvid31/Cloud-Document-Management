import React from 'react';
import styles from './SectionDivider.module.css';

interface SectionDividerProps {
  type?: 'wave' | 'zigzag' | 'dots' | 'gradient' | 'geometric';
  color?: 'primary' | 'secondary' | 'accent';
  animated?: boolean;
}

const SectionDivider: React.FC<SectionDividerProps> = ({ 
  type = 'wave', 
  color = 'primary',
  animated = true 
}) => {
  const renderDivider = () => {
    switch (type) {
      case 'wave':
        return (
          <svg className={`${styles.divider} ${animated ? styles.animated : ''}`} viewBox="0 0 1200 120" preserveAspectRatio="none">
            <path className={styles[color]} d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V0H0V27.35A600.21,600.21,0,0,0,321.39,56.44Z"></path>
          </svg>
        );
      
      case 'zigzag':
        return (
          <svg className={`${styles.divider} ${animated ? styles.animated : ''}`} viewBox="0 0 1200 120" preserveAspectRatio="none">
            <path className={styles[color]} d="M0,0 L50,100 L100,0 L150,100 L200,0 L250,100 L300,0 L350,100 L400,0 L450,100 L500,0 L550,100 L600,0 L650,100 L700,0 L750,100 L800,0 L850,100 L900,0 L950,100 L1000,0 L1050,100 L1100,0 L1150,100 L1200,0 L1200,120 L0,120 Z"></path>
          </svg>
        );
      
      case 'dots':
        return (
          <div className={`${styles.dotsContainer} ${animated ? styles.animated : ''}`}>
            {[...Array(30)].map((_, i) => (
              <div 
                key={i} 
                className={`${styles.dot} ${styles[color]}`}
                style={{ animationDelay: `${i * 0.1}s` }}
              />
            ))}
          </div>
        );
      
      case 'gradient':
        return (
          <div className={`${styles.gradientBar} ${styles[color]} ${animated ? styles.animated : ''}`}>
            <div className={styles.gradientInner}></div>
          </div>
        );
      
      case 'geometric':
        return (
          <div className={`${styles.geometricContainer} ${animated ? styles.animated : ''}`}>
            <div className={`${styles.diamond} ${styles[color]}`}></div>
            <div className={`${styles.diamond} ${styles[color]}`}></div>
            <div className={`${styles.diamond} ${styles[color]}`}></div>
            <div className={`${styles.diamond} ${styles[color]}`}></div>
            <div className={`${styles.diamond} ${styles[color]}`}></div>
          </div>
        );
      
      default:
        return null;
    }
  };

  return <div className={styles.dividerWrapper}>{renderDivider()}</div>;
};

export default SectionDivider;
