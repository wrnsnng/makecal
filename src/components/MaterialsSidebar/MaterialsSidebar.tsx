import { format } from 'date-fns';
import type { MaterialNeed } from '../../types';
import { formatQuantity } from '../../utils/production';
import styles from './MaterialsSidebar.module.css';

interface MaterialsSidebarProps {
  materialNeeds: MaterialNeed[];
  weekStart: Date;
}

export function MaterialsSidebar({ materialNeeds, weekStart }: MaterialsSidebarProps) {
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 6);

  const hasNeeds = materialNeeds.length > 0;

  return (
    <aside className={styles.sidebar}>
      <header className={styles.header}>
        <h2 className={styles.title}>Shopping List</h2>
        <span className={styles.subtitle}>
          {format(weekStart, 'MMM d')} – {format(weekEnd, 'd')}
        </span>
      </header>

      <div className={styles.content}>
        {!hasNeeds && (
          <div className={styles.empty}>
            <div className={styles.emptyIcon}>🛒</div>
            <p className={styles.emptyTitle}>No materials needed</p>
            <p className={styles.emptyText}>
              Add orders to see what materials you'll need for the week
            </p>
          </div>
        )}

        {hasNeeds && (
          <ul className={styles.list}>
            {materialNeeds.map((need) => (
              <li key={need.material.id} className={styles.item}>
                <div className={styles.itemHeader}>
                  <span className={styles.materialName}>{need.material.name}</span>
                  <span className={styles.materialQty}>
                    {formatQuantity(need.totalQuantity, need.material.unit)}
                  </span>
                </div>
                <div className={styles.breakdown}>
                  {need.breakdown.map((b, i) => (
                    <span key={i} className={styles.breakdownItem}>
                      {b.productName} ({formatQuantity(b.quantity, need.material.unit)})
                    </span>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {hasNeeds && (
        <footer className={styles.footer}>
          <span className={styles.footerText}>
            {materialNeeds.length} item{materialNeeds.length !== 1 ? 's' : ''} needed
          </span>
        </footer>
      )}
    </aside>
  );
}
