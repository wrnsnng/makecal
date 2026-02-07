import { useState } from 'react';
import { useStore } from './stores/useStore';
import { Layout } from './components/Layout/Layout';
import { Calendar } from './components/Calendar/Calendar';
import { MaterialsSidebar } from './components/MaterialsSidebar/MaterialsSidebar';
import { ProductsPanel } from './components/ProductsPanel/ProductsPanel';
import { OrdersPanel } from './components/OrdersPanel/OrdersPanel';
import { getProductionTasks, getTasksForWeek, calculateMaterialNeeds } from './utils/production';
import { startOfWeek } from 'date-fns';

type View = 'calendar' | 'products' | 'orders';

export default function App() {
  const store = useStore();
  const [currentView, setCurrentView] = useState<View>('calendar');
  const [selectedWeek, setSelectedWeek] = useState(() => 
    startOfWeek(new Date(), { weekStartsOn: 1 })
  );

  // Calculate production data
  const allTasks = getProductionTasks(store.orders, store.products);
  const weekTasks = getTasksForWeek(allTasks, selectedWeek);
  
  // Get tasks for the current week as flat array for materials
  const tasksThisWeek = Array.from(weekTasks.values()).flat();
  const materialNeeds = calculateMaterialNeeds(tasksThisWeek, store.materials);

  return (
    <Layout
      currentView={currentView}
      onViewChange={setCurrentView}
    >
      {currentView === 'calendar' && (
        <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
          <Calendar
            selectedWeek={selectedWeek}
            onWeekChange={setSelectedWeek}
            tasksByDay={weekTasks}
            orders={store.orders}
            onUpdateOrder={store.updateOrder}
          />
          <MaterialsSidebar 
            materialNeeds={materialNeeds}
            weekStart={selectedWeek}
          />
        </div>
      )}
      {currentView === 'products' && (
        <ProductsPanel
          products={store.products}
          materials={store.materials}
          onAddProduct={store.addProduct}
          onUpdateProduct={store.updateProduct}
          onDeleteProduct={store.deleteProduct}
          onAddMaterial={store.addMaterial}
        />
      )}
      {currentView === 'orders' && (
        <OrdersPanel
          orders={store.orders}
          products={store.products}
          onAddOrder={store.addOrder}
          onUpdateOrder={store.updateOrder}
          onDeleteOrder={store.deleteOrder}
        />
      )}
    </Layout>
  );
}
