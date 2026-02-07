import type { ReactNode } from 'react';
import { useStore } from '../../stores/useStore';
import styles from './Layout.module.css';

type View = 'calendar' | 'products' | 'orders';

interface LayoutProps {
  children: ReactNode;
  currentView: View;
  onViewChange: (view: View) => void;
}

const tabs: { id: View; label: string }[] = [
  { id: 'calendar', label: 'Calendar' },
  { id: 'products', label: 'Products' },
  { id: 'orders', label: 'Orders' },
];

export function Layout({ children, currentView, onViewChange }: LayoutProps) {
  const { resetToDefaults } = useStore();

  return (
    <div className={styles.layout}>
      <header className={styles.topBar}>
        <div className={styles.logoArea}>
          <svg className={styles.logoIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <rect x="3" y="4" width="18" height="18" rx="2" />
            <line x1="3" y1="10" x2="21" y2="10" />
            <line x1="9" y1="2" x2="9" y2="6" />
            <line x1="15" y1="2" x2="15" y2="6" />
          </svg>
          <span className={styles.logoText}>MakeCal</span>
        </div>

        <nav className={styles.tabs}>
          {tabs.map((tab) => (
            <button
              key={tab.id}
              className={`${styles.tab} ${currentView === tab.id ? styles.tabActive : ''}`}
              onClick={() => onViewChange(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        <div className={styles.actions}>
          <button className={styles.resetButton} onClick={resetToDefaults}>
            Reset demo
          </button>
        </div>
      </header>

      <main className={styles.main}>
        {children}
      </main>
    </div>
  );
}
