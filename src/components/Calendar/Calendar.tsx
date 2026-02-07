import { format, isToday, isBefore, startOfDay } from 'date-fns';
import { getWeekDays, getNextWeek, getPrevWeek } from '../../utils/production';
import type { ProductionTask, Order } from '../../types';
import styles from './Calendar.module.css';

interface CalendarProps {
  selectedWeek: Date;
  onWeekChange: (date: Date) => void;
  tasksByDay: Map<string, ProductionTask[]>;
  orders: Order[];
  onUpdateOrder: (id: string, updates: Partial<Order>) => void;
}

export function Calendar({
  selectedWeek,
  onWeekChange,
  tasksByDay,
  orders,
  onUpdateOrder,
}: CalendarProps) {
  const weekDays = getWeekDays(selectedWeek);
  const today = startOfDay(new Date());

  const handlePrevWeek = () => onWeekChange(getPrevWeek(selectedWeek));
  const handleNextWeek = () => onWeekChange(getNextWeek(selectedWeek));
  const handleToday = () => onWeekChange(startOfDay(new Date()));

  // Group tasks by product for each day
  const groupTasksByProduct = (tasks: ProductionTask[]) => {
    const grouped = new Map<string, { product: ProductionTask['product']; tasks: ProductionTask[] }>();
    
    for (const task of tasks) {
      const key = task.product.id;
      if (!grouped.has(key)) {
        grouped.set(key, { product: task.product, tasks: [] });
      }
      grouped.get(key)!.tasks.push(task);
    }
    
    return Array.from(grouped.values());
  };

  const toggleOrderStatus = (orderId: string) => {
    const order = orders.find(o => o.id === orderId);
    if (order) {
      const newStatus = order.status === 'completed' ? 'pending' : 'completed';
      onUpdateOrder(orderId, { status: newStatus });
    }
  };

  return (
    <div className={styles.calendar}>
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <h1 className={styles.title}>Production Calendar</h1>
          <span className={styles.weekLabel}>
            {format(weekDays[0], 'MMM d')} – {format(weekDays[6], 'MMM d, yyyy')}
          </span>
        </div>
        
        <div className={styles.headerRight}>
          <button className={styles.todayButton} onClick={handleToday}>
            Today
          </button>
          <div className={styles.navButtons}>
            <button className={styles.navButton} onClick={handlePrevWeek}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="15,18 9,12 15,6"/>
              </svg>
            </button>
            <button className={styles.navButton} onClick={handleNextWeek}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="9,18 15,12 9,6"/>
              </svg>
            </button>
          </div>
        </div>
      </header>

      <div className={styles.grid}>
        {weekDays.map((day) => {
          const dateStr = format(day, 'yyyy-MM-dd');
          const tasks = tasksByDay.get(dateStr) || [];
          const groupedTasks = groupTasksByProduct(tasks);
          const isPast = isBefore(day, today);
          const isTodayDate = isToday(day);

          return (
            <div
              key={dateStr}
              className={`${styles.dayColumn} ${isPast ? styles.past : ''} ${isTodayDate ? styles.today : ''}`}
            >
              <div className={styles.dayHeader}>
                <span className={styles.dayName}>{format(day, 'EEE')}</span>
                <span className={`${styles.dayNumber} ${isTodayDate ? styles.todayNumber : ''}`}>
                  {format(day, 'd')}
                </span>
              </div>
              
              <div className={styles.dayContent}>
                {groupedTasks.length === 0 && (
                  <div className={styles.emptyDay}>
                    <span className={styles.emptyText}>No production</span>
                  </div>
                )}
                
                {groupedTasks.map(({ product, tasks }) => {
                  const totalQuantity = tasks.reduce((sum, t) => sum + t.orderItem.quantity, 0);
                  const allCompleted = tasks.every(t => 
                    orders.find(o => o.id === t.orderId)?.status === 'completed'
                  );
                  
                  return (
                    <div
                      key={product.id}
                      className={`${styles.productCard} ${allCompleted ? styles.completed : ''}`}
                      style={{ '--product-color': product.color } as React.CSSProperties}
                    >
                      <div className={styles.productHeader}>
                        <span className={styles.productName}>{product.name}</span>
                        <span className={styles.productQuantity}>×{totalQuantity}</span>
                      </div>
                      
                      <div className={styles.ordersList}>
                        {tasks.map((task) => {
                          const order = orders.find(o => o.id === task.orderId);
                          const isCompleted = order?.status === 'completed';
                          
                          return (
                            <button
                              key={`${task.orderId}-${task.product.id}`}
                              className={`${styles.orderItem} ${isCompleted ? styles.orderCompleted : ''}`}
                              onClick={() => toggleOrderStatus(task.orderId)}
                            >
                              <span className={styles.checkbox}>
                                {isCompleted && (
                                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                                    <polyline points="20,6 9,17 4,12"/>
                                  </svg>
                                )}
                              </span>
                              <span className={styles.orderCustomer}>{task.customerName}</span>
                              <span className={styles.orderQty}>×{task.orderItem.quantity}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
