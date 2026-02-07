import { useState, useEffect, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import type { Product, Order, Material } from '../types';

const STORAGE_KEYS = {
  products: 'makecal_products',
  orders: 'makecal_orders',
  materials: 'makecal_materials',
};

function loadFromStorage<T>(key: string, defaultValue: T): T {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : defaultValue;
  } catch {
    return defaultValue;
  }
}

function saveToStorage<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

// Default materials for small food producers
const defaultMaterials: Material[] = [
  { id: 'flour', name: 'All-Purpose Flour', unit: 'kg' },
  { id: 'sugar', name: 'Sugar', unit: 'kg' },
  { id: 'butter', name: 'Butter', unit: 'kg' },
  { id: 'eggs', name: 'Eggs', unit: 'units' },
  { id: 'milk', name: 'Milk', unit: 'L' },
  { id: 'vanilla', name: 'Vanilla Extract', unit: 'ml' },
  { id: 'chocolate', name: 'Chocolate', unit: 'kg' },
  { id: 'yeast', name: 'Yeast', unit: 'g' },
  { id: 'salt', name: 'Salt', unit: 'g' },
  { id: 'cream', name: 'Heavy Cream', unit: 'L' },
];

// Sample products for demo - use fixed IDs for demo orders
const PRODUCT_IDS = {
  sourdough: 'prod-sourdough',
  croissant: 'prod-croissant',
  cake: 'prod-cake',
};

const sampleProducts: Product[] = [
  {
    id: PRODUCT_IDS.sourdough,
    name: 'Sourdough Loaf',
    description: 'Traditional sourdough bread',
    color: '#C4632A',
    prepDays: 2,
    materials: [
      { materialId: 'flour', quantity: 0.5 },
      { materialId: 'salt', quantity: 10 },
      { materialId: 'yeast', quantity: 5 },
    ],
  },
  {
    id: PRODUCT_IDS.croissant,
    name: 'Chocolate Croissant',
    description: 'Buttery croissant with chocolate',
    color: '#8B7355',
    prepDays: 1,
    materials: [
      { materialId: 'flour', quantity: 0.15 },
      { materialId: 'butter', quantity: 0.1 },
      { materialId: 'chocolate', quantity: 0.05 },
      { materialId: 'eggs', quantity: 1 },
      { materialId: 'sugar', quantity: 0.02 },
    ],
  },
  {
    id: PRODUCT_IDS.cake,
    name: 'Vanilla Cake',
    description: '8-inch celebration cake',
    color: '#6B8E5A',
    prepDays: 1,
    materials: [
      { materialId: 'flour', quantity: 0.3 },
      { materialId: 'sugar', quantity: 0.25 },
      { materialId: 'butter', quantity: 0.2 },
      { materialId: 'eggs', quantity: 4 },
      { materialId: 'milk', quantity: 0.25 },
      { materialId: 'vanilla', quantity: 10 },
    ],
  },
];

// Sample orders to show the workflow (based on current date)
function getSampleOrders(): Order[] {
  const today = new Date();
  const getDate = (daysFromNow: number) => {
    const d = new Date(today);
    d.setDate(d.getDate() + daysFromNow);
    return d.toISOString().split('T')[0];
  };

  return [
    {
      id: 'order-1',
      customerName: "Sarah's Cafe",
      dueDate: getDate(2), // Day after tomorrow
      items: [
        { productId: PRODUCT_IDS.sourdough, quantity: 12 },
        { productId: PRODUCT_IDS.croissant, quantity: 24 },
      ],
      status: 'pending',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'order-2',
      customerName: 'The Morning Bean',
      dueDate: getDate(3),
      items: [
        { productId: PRODUCT_IDS.croissant, quantity: 18 },
      ],
      status: 'pending',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'order-3',
      customerName: 'Emma Wilson',
      dueDate: getDate(4),
      items: [
        { productId: PRODUCT_IDS.cake, quantity: 1 },
      ],
      notes: 'Birthday cake - write "Happy 30th!"',
      status: 'pending',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'order-4',
      customerName: 'Riverside Market',
      dueDate: getDate(5),
      items: [
        { productId: PRODUCT_IDS.sourdough, quantity: 20 },
        { productId: PRODUCT_IDS.croissant, quantity: 30 },
      ],
      status: 'pending',
      createdAt: new Date().toISOString(),
    },
  ];
}

export function useStore() {
  const [materials, setMaterials] = useState<Material[]>(() =>
    loadFromStorage(STORAGE_KEYS.materials, defaultMaterials)
  );
  const [products, setProducts] = useState<Product[]>(() =>
    loadFromStorage(STORAGE_KEYS.products, sampleProducts)
  );
  const [orders, setOrders] = useState<Order[]>(() =>
    loadFromStorage(STORAGE_KEYS.orders, getSampleOrders())
  );

  // Persist to localStorage
  useEffect(() => {
    saveToStorage(STORAGE_KEYS.materials, materials);
  }, [materials]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.products, products);
  }, [products]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.orders, orders);
  }, [orders]);

  // Material actions
  const addMaterial = useCallback((material: Omit<Material, 'id'>) => {
    const newMaterial = { ...material, id: uuidv4() };
    setMaterials(prev => [...prev, newMaterial]);
    return newMaterial;
  }, []);

  const updateMaterial = useCallback((id: string, updates: Partial<Material>) => {
    setMaterials(prev =>
      prev.map(m => (m.id === id ? { ...m, ...updates } : m))
    );
  }, []);

  const deleteMaterial = useCallback((id: string) => {
    setMaterials(prev => prev.filter(m => m.id !== id));
  }, []);

  // Product actions
  const addProduct = useCallback((product: Omit<Product, 'id'>) => {
    const newProduct = { ...product, id: uuidv4() };
    setProducts(prev => [...prev, newProduct]);
    return newProduct;
  }, []);

  const updateProduct = useCallback((id: string, updates: Partial<Product>) => {
    setProducts(prev =>
      prev.map(p => (p.id === id ? { ...p, ...updates } : p))
    );
  }, []);

  const deleteProduct = useCallback((id: string) => {
    setProducts(prev => prev.filter(p => p.id !== id));
  }, []);

  // Order actions
  const addOrder = useCallback((order: Omit<Order, 'id' | 'createdAt'>) => {
    const newOrder = {
      ...order,
      id: uuidv4(),
      createdAt: new Date().toISOString(),
    };
    setOrders(prev => [...prev, newOrder]);
    return newOrder;
  }, []);

  const updateOrder = useCallback((id: string, updates: Partial<Order>) => {
    setOrders(prev =>
      prev.map(o => (o.id === id ? { ...o, ...updates } : o))
    );
  }, []);

  const deleteOrder = useCallback((id: string) => {
    setOrders(prev => prev.filter(o => o.id !== id));
  }, []);

  const resetToDefaults = useCallback(() => {
    setMaterials(defaultMaterials);
    setProducts(sampleProducts);
    setOrders(getSampleOrders());
  }, []);

  return {
    materials,
    products,
    orders,
    addMaterial,
    updateMaterial,
    deleteMaterial,
    addProduct,
    updateProduct,
    deleteProduct,
    addOrder,
    updateOrder,
    deleteOrder,
    resetToDefaults,
  };
}
