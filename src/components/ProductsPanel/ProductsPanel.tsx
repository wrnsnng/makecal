import { useState } from 'react';
import type { Product, Material, ProductMaterial } from '../../types';
import styles from './ProductsPanel.module.css';

interface ProductsPanelProps {
  products: Product[];
  materials: Material[];
  onAddProduct: (product: Omit<Product, 'id'>) => void;
  onUpdateProduct: (id: string, updates: Partial<Product>) => void;
  onDeleteProduct: (id: string) => void;
  onAddMaterial: (material: Omit<Material, 'id'>) => Material;
}

const COLORS = [
  '#C4632A',  // terracotta
  '#8B7355',  // warm brown
  '#6B8E5A',  // sage green
  '#B8860B',  // dark goldenrod
  '#8B6F8E',  // muted plum
  '#5B7F95',  // dusty blue
  '#CD853F',  // peru/wheat
  '#A0522D',  // sienna
  '#708090',  // slate gray
  '#9B7653',  // light walnut
];

export function ProductsPanel({
  products,
  materials,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onAddMaterial,
}: ProductsPanelProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    color: COLORS[0],
    prepDays: 1,
    materials: [] as ProductMaterial[],
  });
  const [newMaterialName, setNewMaterialName] = useState('');
  const [newMaterialUnit, setNewMaterialUnit] = useState('kg');

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      color: COLORS[0],
      prepDays: 1,
      materials: [],
    });
    setIsAdding(false);
    setEditingId(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    if (editingId) {
      onUpdateProduct(editingId, formData);
    } else {
      onAddProduct(formData);
    }
    resetForm();
  };

  const startEdit = (product: Product) => {
    setEditingId(product.id);
    setFormData({
      name: product.name,
      description: product.description || '',
      color: product.color,
      prepDays: product.prepDays,
      materials: [...product.materials],
    });
    setIsAdding(true);
  };

  const addMaterialToProduct = (materialId: string) => {
    if (formData.materials.some(m => m.materialId === materialId)) return;
    setFormData(prev => ({
      ...prev,
      materials: [...prev.materials, { materialId, quantity: 1 }],
    }));
  };

  const updateMaterialQuantity = (materialId: string, quantity: number) => {
    setFormData(prev => ({
      ...prev,
      materials: prev.materials.map(m =>
        m.materialId === materialId ? { ...m, quantity } : m
      ),
    }));
  };

  const removeMaterialFromProduct = (materialId: string) => {
    setFormData(prev => ({
      ...prev,
      materials: prev.materials.filter(m => m.materialId !== materialId),
    }));
  };

  const handleAddNewMaterial = () => {
    if (!newMaterialName.trim()) return;
    const newMaterial = onAddMaterial({ name: newMaterialName, unit: newMaterialUnit });
    addMaterialToProduct(newMaterial.id);
    setNewMaterialName('');
  };

  const getMaterialById = (id: string) => materials.find(m => m.id === id);

  return (
    <div className={styles.panel}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Products</h1>
          <p className={styles.subtitle}>Define your products and their ingredients</p>
        </div>
        {!isAdding && (
          <button className={styles.addButton} onClick={() => setIsAdding(true)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="12" y1="5" x2="12" y2="19"/>
              <line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            Add Product
          </button>
        )}
      </header>

      <div className={styles.content}>
        {isAdding && (
          <form onSubmit={handleSubmit} className={styles.form}>
            <h3 className={styles.formTitle}>
              {editingId ? 'Edit Product' : 'New Product'}
            </h3>
            
            <div className={styles.formGrid}>
              <div className={styles.field}>
                <label className={styles.label}>Name</label>
                <input
                  type="text"
                  className={styles.input}
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="e.g., Sourdough Loaf"
                  autoFocus
                />
              </div>

              <div className={styles.field}>
                <label className={styles.label}>Prep Days</label>
                <input
                  type="number"
                  className={styles.input}
                  value={formData.prepDays}
                  onChange={(e) => setFormData(prev => ({ ...prev, prepDays: parseInt(e.target.value) || 1 }))}
                  min="0"
                  max="14"
                />
              </div>
            </div>

            <div className={styles.field}>
              <label className={styles.label}>Description (optional)</label>
              <input
                type="text"
                className={styles.input}
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Brief description"
              />
            </div>

            <div className={styles.field}>
              <label className={styles.label}>Color</label>
              <div className={styles.colorPicker}>
                {COLORS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    className={`${styles.colorOption} ${formData.color === color ? styles.colorSelected : ''}`}
                    style={{ background: color }}
                    onClick={() => setFormData(prev => ({ ...prev, color }))}
                  />
                ))}
              </div>
            </div>

            <div className={styles.field}>
              <label className={styles.label}>Materials Required</label>
              
              <div className={styles.materialsList}>
                {formData.materials.map((pm) => {
                  const material = getMaterialById(pm.materialId);
                  if (!material) return null;
                  
                  return (
                    <div key={pm.materialId} className={styles.materialRow}>
                      <span className={styles.materialName}>{material.name}</span>
                      <div className={styles.materialQtyInput}>
                        <input
                          type="number"
                          value={pm.quantity}
                          onChange={(e) => updateMaterialQuantity(pm.materialId, parseFloat(e.target.value) || 0)}
                          step="0.01"
                          min="0"
                        />
                        <span className={styles.materialUnit}>{material.unit}</span>
                      </div>
                      <button
                        type="button"
                        className={styles.removeButton}
                        onClick={() => removeMaterialFromProduct(pm.materialId)}
                      >
                        ×
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className={styles.addMaterialSection}>
                <select
                  className={styles.select}
                  value=""
                  onChange={(e) => addMaterialToProduct(e.target.value)}
                >
                  <option value="">Add existing material...</option>
                  {materials
                    .filter(m => !formData.materials.some(pm => pm.materialId === m.id))
                    .map(m => (
                      <option key={m.id} value={m.id}>{m.name} ({m.unit})</option>
                    ))
                  }
                </select>
                
                <div className={styles.newMaterialRow}>
                  <input
                    type="text"
                    className={styles.input}
                    placeholder="Or add new material..."
                    value={newMaterialName}
                    onChange={(e) => setNewMaterialName(e.target.value)}
                  />
                  <select
                    className={styles.unitSelect}
                    value={newMaterialUnit}
                    onChange={(e) => setNewMaterialUnit(e.target.value)}
                  >
                    <option value="kg">kg</option>
                    <option value="g">g</option>
                    <option value="L">L</option>
                    <option value="ml">ml</option>
                    <option value="units">units</option>
                  </select>
                  <button
                    type="button"
                    className={styles.addMaterialButton}
                    onClick={handleAddNewMaterial}
                    disabled={!newMaterialName.trim()}
                  >
                    Add
                  </button>
                </div>
              </div>
            </div>

            <div className={styles.formActions}>
              <button type="button" className={styles.cancelButton} onClick={resetForm}>
                Cancel
              </button>
              <button type="submit" className={styles.submitButton}>
                {editingId ? 'Save Changes' : 'Create Product'}
              </button>
            </div>
          </form>
        )}

        <div className={styles.productList}>
          {products.map((product) => (
            <div
              key={product.id}
              className={styles.productCard}
              style={{ '--product-color': product.color } as React.CSSProperties}
            >
              <div className={styles.colorBar} />
              <div className={styles.cardBody}>
                <div className={styles.productHeader}>
                  <div className={styles.productInfo}>
                    <h3 className={styles.productName}>{product.name}</h3>
                    {product.description && (
                      <p className={styles.productDesc}>{product.description}</p>
                    )}
                  </div>
                  <div className={styles.productActions}>
                    <button
                      className={styles.iconButton}
                      onClick={() => startEdit(product)}
                      title="Edit"
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                      </svg>
                    </button>
                    <button
                      className={styles.iconButton}
                      onClick={() => onDeleteProduct(product.id)}
                      title="Delete"
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polyline points="3,6 5,6 21,6"/>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                      </svg>
                    </button>
                  </div>
                </div>
                
                <div className={styles.productMeta}>
                  <span className={styles.metaItem}>
                    {product.prepDays} day{product.prepDays !== 1 ? 's' : ''} prep
                  </span>
                  <span className={styles.metaDivider} />
                  <span className={styles.metaItem}>
                    {product.materials.length} ingredient{product.materials.length !== 1 ? 's' : ''}
                  </span>
                </div>

                {product.materials.length > 0 && (
                  <ul className={styles.ingredientList}>
                    {product.materials.map((pm) => {
                      const material = getMaterialById(pm.materialId);
                      return material ? (
                        <li key={pm.materialId} className={styles.ingredientItem}>
                          <span className={styles.ingredientName}>{material.name}</span>
                          <span className={styles.ingredientQty}>
                            {pm.quantity} {material.unit}
                          </span>
                        </li>
                      ) : null;
                    })}
                  </ul>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
