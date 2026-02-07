import type { ReactNode } from 'react';
import styles from './Layout.module.css';

type View = 'calendar' | 'products' | 'orders';

interface LayoutProps {
  children: ReactNode;
  currentView: View;
  onViewChange: (view: View) => void;
}

export function Layout({ children, currentView, onViewChange }: LayoutProps) {
  return (
    <div className={styles.layout}>
      <nav className={styles.sidebar}>
        <div className={styles.logo}>
          <span className={styles.logoIcon}>📅</span>
          <span className={styles.logoText}>MakeCal</span>
        </div>
        
        <div className={styles.nav}>
          <button
            className={`${styles.navItem} ${currentView === 'calendar' ? styles.active : ''}`}
            onClick={() => onViewChange('calendar')}
          >
            <svg className={styles.navIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
              <line x1="16" y1="2" x2="16" y2="6"/>
              <line x1="8" y1="2" x2="8" y2="6"/>
              <line x1="3" y1="10" x2="21" y2="10"/>
            </svg>
            Calendar
          </button>
          
          <button
            className={`${styles.navItem} ${currentView === 'products' ? styles.active : ''}`}
            onClick={() => onViewChange('products')}
          >
            <svg className={styles.navIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
              <line x1="3" y1="6" x2="21" y2="6"/>
              <path d="M16 10a4 4 0 0 1-8 0"/>
            </svg>
            Products
          </button>
          
          <button
            className={`${styles.navItem} ${currentView === 'orders' ? styles.active : ''}`}
            onClick={() => onViewChange('orders')}
          >
            <svg className={styles.navIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14,2 14,8 20,8"/>
              <line x1="16" y1="13" x2="8" y2="13"/>
              <line x1="16" y1="17" x2="8" y2="17"/>
              <polyline points="10,9 9,9 8,9"/>
            </svg>
            Orders
          </button>
        </div>
        
        <div className={styles.footer}>
          <span className={styles.version}>v1.0 MVP</span>
        </div>
      </nav>
      
      <main className={styles.main}>
        {children}
      </main>
    </div>
  );
}
