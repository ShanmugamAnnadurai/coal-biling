export interface Bill {
  id?: number;
  customerName: string;
  quantity: number;
  pricePerTon: number;
  totalAmount: number;
  dateTime?: string;
}

export interface StockMovement {
  id?: number;
  type: 'IN' | 'OUT';
  quantity: number;
  date: string;
  notes?: string;
  dateTime?: string;
}

export interface Customer {
  id?: number;
  name: string;
  phone?: string;
  totalPurchases: number;
  totalOrders: number;
  lastPurchaseDate?: string;
}

export interface DashboardSummary {
  todaysSales: number;
  todaysBillCount: number;
  currentStock: number;
  soldToday: number;
  todaysBills: Bill[];
}

export interface Report {
  fromDate: string;
  toDate: string;
  totalSales: number;
  totalBills: number;
  totalQuantitySold: number;
  totalStockIn: number;
  totalStockOut: number;
  bills: Bill[];
  stockMovements: StockMovement[];
}

export interface SyncStatus {
  enabled: boolean;
  available: boolean;
  synced: boolean;
  dirty: boolean;
  lastSyncTime?: string;
  lastError?: string;
}
