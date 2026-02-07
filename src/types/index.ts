export interface Material {
  id: string;
  name: string;
  unit: string; // e.g., "kg", "L", "units"
}

export interface ProductMaterial {
  materialId: string;
  quantity: number;
}

export interface Product {
  id: string;
  name: string;
  description?: string;
  color: string; // For calendar card colors
  materials: ProductMaterial[];
  prepDays: number; // Days before due date to start production
}

export interface OrderItem {
  productId: string;
  quantity: number;
}

export interface Order {
  id: string;
  customerName: string;
  dueDate: string; // ISO date string
  items: OrderItem[];
  notes?: string;
  status: 'pending' | 'in-progress' | 'completed';
  createdAt: string;
}

export interface ProductionTask {
  orderId: string;
  orderItem: OrderItem;
  product: Product;
  dueDate: string;
  productionDate: string;
  customerName: string;
}

export interface MaterialNeed {
  material: Material;
  totalQuantity: number;
  breakdown: {
    productName: string;
    quantity: number;
    orderCount: number;
  }[];
}
