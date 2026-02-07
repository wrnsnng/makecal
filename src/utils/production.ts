import { addDays, subDays, format, startOfWeek, endOfWeek, eachDayOfInterval, parseISO } from 'date-fns';
import type { Order, Product, Material, ProductionTask, MaterialNeed } from '../types';

export function getProductionDate(dueDate: string, prepDays: number): string {
  const due = parseISO(dueDate);
  const prodDate = subDays(due, prepDays);
  return format(prodDate, 'yyyy-MM-dd');
}

export function getWeekDays(date: Date): Date[] {
  const start = startOfWeek(date, { weekStartsOn: 1 }); // Monday start
  const end = endOfWeek(date, { weekStartsOn: 1 });
  return eachDayOfInterval({ start, end });
}

export function getProductionTasks(
  orders: Order[],
  products: Product[]
): ProductionTask[] {
  const tasks: ProductionTask[] = [];
  const productMap = new Map(products.map(p => [p.id, p]));

  for (const order of orders) {
    if (order.status === 'completed') continue;

    for (const item of order.items) {
      const product = productMap.get(item.productId);
      if (!product) continue;

      const productionDate = getProductionDate(order.dueDate, product.prepDays);

      tasks.push({
        orderId: order.id,
        orderItem: item,
        product,
        dueDate: order.dueDate,
        productionDate,
        customerName: order.customerName,
      });
    }
  }

  return tasks;
}

export function getTasksForDate(tasks: ProductionTask[], date: Date): ProductionTask[] {
  const dateStr = format(date, 'yyyy-MM-dd');
  return tasks.filter(t => t.productionDate === dateStr);
}

export function getTasksForWeek(
  tasks: ProductionTask[],
  weekStart: Date
): Map<string, ProductionTask[]> {
  const weekDays = getWeekDays(weekStart);
  const tasksByDay = new Map<string, ProductionTask[]>();

  for (const day of weekDays) {
    const dateStr = format(day, 'yyyy-MM-dd');
    tasksByDay.set(dateStr, getTasksForDate(tasks, day));
  }

  return tasksByDay;
}

export function calculateMaterialNeeds(
  tasks: ProductionTask[],
  materials: Material[]
): MaterialNeed[] {
  const materialMap = new Map(materials.map(m => [m.id, m]));
  const needsMap = new Map<string, MaterialNeed>();

  for (const task of tasks) {
    for (const pm of task.product.materials) {
      const material = materialMap.get(pm.materialId);
      if (!material) continue;

      const totalNeeded = pm.quantity * task.orderItem.quantity;

      if (!needsMap.has(pm.materialId)) {
        needsMap.set(pm.materialId, {
          material,
          totalQuantity: 0,
          breakdown: [],
        });
      }

      const need = needsMap.get(pm.materialId)!;
      need.totalQuantity += totalNeeded;

      // Update or add breakdown
      const existingBreakdown = need.breakdown.find(
        b => b.productName === task.product.name
      );
      if (existingBreakdown) {
        existingBreakdown.quantity += totalNeeded;
        existingBreakdown.orderCount += 1;
      } else {
        need.breakdown.push({
          productName: task.product.name,
          quantity: totalNeeded,
          orderCount: 1,
        });
      }
    }
  }

  return Array.from(needsMap.values()).sort((a, b) =>
    a.material.name.localeCompare(b.material.name)
  );
}

export function formatQuantity(quantity: number, unit: string): string {
  // Smart formatting based on quantity size
  if (quantity >= 1000 && (unit === 'g' || unit === 'ml')) {
    return `${(quantity / 1000).toFixed(1)} ${unit === 'g' ? 'kg' : 'L'}`;
  }
  if (quantity < 0.1) {
    return `${(quantity * 1000).toFixed(0)} ${unit === 'kg' ? 'g' : unit === 'L' ? 'ml' : unit}`;
  }
  if (Number.isInteger(quantity)) {
    return `${quantity} ${unit}`;
  }
  return `${quantity.toFixed(2)} ${unit}`;
}

export function getNextWeek(date: Date): Date {
  return addDays(startOfWeek(date, { weekStartsOn: 1 }), 7);
}

export function getPrevWeek(date: Date): Date {
  return subDays(startOfWeek(date, { weekStartsOn: 1 }), 7);
}
