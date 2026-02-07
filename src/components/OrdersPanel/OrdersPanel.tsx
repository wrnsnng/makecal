import { useState } from 'react';
import { format, parseISO, isBefore, startOfDay, differenceInCalendarDays } from 'date-fns';
import type { Order, Product, OrderItem } from '../../types';
import styles from './OrdersPanel.module.css';

interface OrdersPanelProps {
  orders: Order[];
  products: Product[];
  onAddOrder: (order: Omit<Order, 'id' | 'createdAt'>) => void;
  onUpdateOrder: (id: string, updates: Partial<Order>) => void;
  onDeleteOrder: (id: string) => void;
}

function formatRelativeDate(dateStr: string): string {
  const date = parseISO(dateStr);
  const today = startOfDay(new Date());
  const diff = differenceInCalendarDays(date, today);
  
  if (diff < -1) return `${Math.abs(diff)} days ago`;
  if (diff === -1) return 'Yesterday';
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  if (diff <= 7) return `In ${diff} days`;
  return format(date, 'MMM d');
}

export function OrdersPanel({
  orders,
  products,
  onAddOrder,
  onUpdateOrder,
  onDeleteOrder,
}: OrdersPanelProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    customerName: '',
    dueDate: format(new Date(), 'yyyy-MM-dd'),
    notes: '',
    items: [] as OrderItem[],
  });

  const today = startOfDay(new Date());

  const resetForm = () => {
    setFormData({
      customerName: '',
      dueDate: format(new Date(), 'yyyy-MM-dd'),
      notes: '',
      items: [],
    });
    setIsAdding(false);
    setEditingId(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.customerName.trim() || formData.items.length === 0) return;

    if (editingId) {
      onUpdateOrder(editingId, formData);
    } else {
      onAddOrder({ ...formData, status: 'pending' });
    }
    resetForm();
  };

  const startEdit = (order: Order) => {
    setEditingId(order.id);
    setFormData({
      customerName: order.customerName,
      dueDate: order.dueDate,
      notes: order.notes || '',
      items: [...order.items],
    });
    setIsAdding(true);
  };

  const addItemToOrder = (productId: string) => {
    if (formData.items.some(item => item.productId === productId)) return;
    setFormData(prev => ({
      ...prev,
      items: [...prev.items, { productId, quantity: 1 }],
    }));
  };

  const updateItemQuantity = (productId: string, quantity: number) => {
    setFormData(prev => ({
      ...prev,
      items: prev.items.map(item =>
        item.productId === productId ? { ...item, quantity } : item
      ),
    }));
  };

  const removeItemFromOrder = (productId: string) => {
    setFormData(prev => ({
      ...prev,
      items: prev.items.filter(item => item.productId !== productId),
    }));
  };

  const getProductById = (id: string) => products.find(p => p.id === id);

  const sortedOrders = [...orders].sort((a, b) => {
    if (a.status === 'completed' && b.status !== 'completed') return 1;
    if (a.status !== 'completed' && b.status === 'completed') return -1;
    return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
  });

  const getOrderStatus = (order: Order) => {
    if (order.status === 'completed') return 'completed';
    const dueDate = parseISO(order.dueDate);
    if (isBefore(dueDate, today)) return 'overdue';
    return 'pending';
  };

  return (
    <div className={styles.panel}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Orders</h1>
          <p className={styles.subtitle}>Manage customer orders and due dates</p>
        </div>
        {!isAdding && (
          <button className={styles.addButton} onClick={() => setIsAdding(true)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="12" y1="5" x2="12" y2="19"/>
              <line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            New Order
          </button>
        )}
      </header>

      <div className={styles.content}>
        {isAdding && (
          <form onSubmit={handleSubmit} className={styles.form}>
            <h3 className={styles.formTitle}>
              {editingId ? 'Edit Order' : 'New Order'}
            </h3>
            
            <div className={styles.formGrid}>
              <div className={styles.field}>
                <label className={styles.label}>Customer Name</label>
                <input
                  type="text"
                  className={styles.input}
                  value={formData.customerName}
                  onChange={(e) => setFormData(prev => ({ ...prev, customerName: e.target.value }))}
                  placeholder="e.g., Sarah's Cafe"
                  autoFocus
                />
              </div>

              <div className={styles.field}>
                <label className={styles.label}>Due Date</label>
                <input
                  type="date"
                  className={styles.input}
                  value={formData.dueDate}
                  onChange={(e) => setFormData(prev => ({ ...prev, dueDate: e.target.value }))}
                />
              </div>
            </div>

            <div className={styles.field}>
              <label className={styles.label}>Notes (optional)</label>
              <input
                type="text"
                className={styles.input}
                value={formData.notes}
                onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                placeholder="Any special instructions..."
              />
            </div>

            <div className={styles.field}>
              <label className={styles.label}>Order Items</label>
              
              {formData.items.length === 0 && (
                <p className={styles.noItems}>No items added yet. Select products below.</p>
              )}
              
              <div className={styles.itemsList}>
                {formData.items.map((item) => {
                  const product = getProductById(item.productId);
                  if (!product) return null;
                  
                  return (
                    <div
                      key={item.productId}
                      className={styles.itemRow}
                      style={{ '--product-color': product.color } as React.CSSProperties}
                    >
                      <span className={styles.itemColorDot} />
                      <span className={styles.itemName}>{product.name}</span>
                      <div className={styles.itemQtyInput}>
                        <button
                          type="button"
                          className={styles.qtyButton}
                          onClick={() => updateItemQuantity(item.productId, Math.max(1, item.quantity - 1))}
                        >
                          -
                        </button>
                        <input
                          type="number"
                          value={item.quantity}
                          onChange={(e) => updateItemQuantity(item.productId, parseInt(e.target.value) || 1)}
                          min="1"
                        />
                        <button
                          type="button"
                          className={styles.qtyButton}
                          onClick={() => updateItemQuantity(item.productId, item.quantity + 1)}
                        >
                          +
                        </button>
                      </div>
                      <button
                        type="button"
                        className={styles.removeButton}
                        onClick={() => removeItemFromOrder(item.productId)}
                      >
                        ×
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className={styles.productSelector}>
                <span className={styles.selectorLabel}>Add product:</span>
                <div className={styles.productButtons}>
                  {products
                    .filter(p => !formData.items.some(item => item.productId === p.id))
                    .map(product => (
                      <button
                        key={product.id}
                        type="button"
                        className={styles.productButton}
                        style={{ '--product-color': product.color } as React.CSSProperties}
                        onClick={() => addItemToOrder(product.id)}
                      >
                        <span className={styles.productButtonDot} />
                        {product.name}
                      </button>
                    ))
                  }
                </div>
              </div>
            </div>

            <div className={styles.formActions}>
              <button type="button" className={styles.cancelButton} onClick={resetForm}>
                Cancel
              </button>
              <button
                type="submit"
                className={styles.submitButton}
                disabled={!formData.customerName.trim() || formData.items.length === 0}
              >
                {editingId ? 'Save Changes' : 'Create Order'}
              </button>
            </div>
          </form>
        )}

        {sortedOrders.length === 0 && !isAdding && (
          <div className={styles.empty}>
            <h3 className={styles.emptyTitle}>No orders yet</h3>
            <p className={styles.emptyText}>
              Create your first order to see it on the production calendar
            </p>
          </div>
        )}

        {/* ─── Table-like order list ─── */}
        {sortedOrders.length > 0 && (
          <div className={styles.table}>
            <div className={styles.tableHeader}>
              <span className={styles.colStatus} />
              <span className={styles.colCustomer}>Customer</span>
              <span className={styles.colItems}>Items</span>
              <span className={styles.colDue}>Due</span>
              <span className={styles.colActions} />
            </div>
            
            {sortedOrders.map((order) => {
              const status = getOrderStatus(order);
              
              return (
                <div
                  key={order.id}
                  className={`${styles.tableRow} ${styles[status]}`}
                >
                  <span className={styles.colStatus}>
                    <span className={`${styles.statusDot} ${styles[`dot_${status}`]}`} />
                  </span>
                  
                  <div className={styles.colCustomer}>
                    <span className={styles.customerName}>{order.customerName}</span>
                    {order.notes && (
                      <span className={styles.orderNotes}>{order.notes}</span>
                    )}
                  </div>
                  
                  <div className={styles.colItems}>
                    {order.items.map((item) => {
                      const product = getProductById(item.productId);
                      return product ? (
                        <span
                          key={item.productId}
                          className={styles.itemPill}
                          style={{ '--product-color': product.color } as React.CSSProperties}
                        >
                          <span className={styles.pillDot} />
                          {product.name} ×{item.quantity}
                        </span>
                      ) : null;
                    })}
                  </div>
                  
                  <div className={styles.colDue}>
                    <span className={`${styles.dueDate} ${status === 'overdue' ? styles.dueDateOverdue : ''}`}>
                      {formatRelativeDate(order.dueDate)}
                    </span>
                    <span className={styles.dueDateFull}>
                      {format(parseISO(order.dueDate), 'MMM d')}
                    </span>
                  </div>
                  
                  <div className={styles.colActions}>
                    {status !== 'completed' ? (
                      <button
                        className={styles.completeButton}
                        onClick={() => onUpdateOrder(order.id, { status: 'completed' })}
                        title="Mark complete"
                      >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <polyline points="20,6 9,17 4,12"/>
                        </svg>
                      </button>
                    ) : (
                      <button
                        className={styles.reopenButton}
                        onClick={() => onUpdateOrder(order.id, { status: 'pending' })}
                        title="Reopen"
                      >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <polyline points="1,4 1,10 7,10"/>
                          <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/>
                        </svg>
                      </button>
                    )}
                    <button
                      className={styles.iconButton}
                      onClick={() => startEdit(order)}
                      title="Edit"
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                      </svg>
                    </button>
                    <button
                      className={styles.iconButton}
                      onClick={() => onDeleteOrder(order.id)}
                      title="Delete"
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polyline points="3,6 5,6 21,6"/>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                      </svg>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
