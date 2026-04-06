import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardService } from '../../services/dashboard.service';
import { DashboardSummary, Bill } from '../../models/models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="dashboard">
      <h1 class="page-title">DASHBOARD</h1>

      <div class="overview-section">
        <h2 class="section-subtitle">TODAY'S OVERVIEW</h2>
        <div class="stats-grid">
          <div class="stat-card sales">
            <div class="stat-icon">
              <span class="material-icons">payments</span>
            </div>
            <div class="stat-info">
              <span class="stat-label">TODAY'S SALES</span>
              <span class="stat-value">₹{{ formatCurrency(summary().todaysSales) }}</span>
              <span class="stat-sub">{{ summary().todaysBillCount }} bills</span>
            </div>
          </div>

          <div class="stat-card stock">
            <div class="stat-icon">
              <span class="material-icons">inventory</span>
            </div>
            <div class="stat-info">
              <span class="stat-label">CURRENT STOCK</span>
              <span class="stat-value">{{ summary().currentStock.toFixed(2) }}</span>
              <span class="stat-sub">TONS</span>
            </div>
          </div>

          <div class="stat-card sold">
            <div class="stat-icon">
              <span class="material-icons">local_shipping</span>
            </div>
            <div class="stat-info">
              <span class="stat-label">SOLD TODAY</span>
              <span class="stat-value">{{ summary().soldToday.toFixed(2) }}</span>
              <span class="stat-sub">TONS</span>
            </div>
          </div>
        </div>
      </div>

      <div class="bills-section">
        <h2 class="section-title">Today's Bills</h2>
        <div class="table-container">
          <table class="data-table">
            <thead>
              <tr>
                <th>Time</th>
                <th>Customer</th>
                <th>Quantity</th>
                <th>Price/Ton</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              @for (bill of summary().todaysBills; track bill.id) {
                <tr>
                  <td class="time-cell">{{ formatTime(bill.dateTime!) }}</td>
                  <td>{{ bill.customerName }}</td>
                  <td>{{ bill.quantity.toFixed(1) }} t</td>
                  <td>₹ {{ formatCurrency(bill.pricePerTon) }}</td>
                  <td class="amount-cell">₹ {{ formatCurrency(bill.totalAmount) }}</td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="5" class="empty-state">No bills today</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard {
      max-width: 1200px;
    }

    .page-title {
      font-size: 28px;
      font-weight: 800;
      color: #f8fafc;
      margin-bottom: 32px;
      letter-spacing: 1px;
    }

    .section-subtitle {
      font-size: 12px;
      font-weight: 600;
      color: #94a3b8;
      letter-spacing: 2px;
      margin-bottom: 16px;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 20px;
      margin-bottom: 40px;
    }

    .stat-card {
      background: #1e293b;
      border-radius: 12px;
      padding: 24px;
      display: flex;
      align-items: center;
      gap: 16px;
      border: 1px solid #334155;
    }

    .stat-icon {
      width: 48px;
      height: 48px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .stat-icon .material-icons {
      font-size: 24px;
    }

    .sales .stat-icon {
      background: rgba(34, 197, 94, 0.15);
      color: #22c55e;
    }

    .stock .stat-icon {
      background: rgba(59, 130, 246, 0.15);
      color: #3b82f6;
    }

    .sold .stat-icon {
      background: rgba(249, 115, 22, 0.15);
      color: #f97316;
    }

    .stat-info {
      display: flex;
      flex-direction: column;
    }

    .stat-label {
      font-size: 11px;
      font-weight: 600;
      color: #94a3b8;
      letter-spacing: 1px;
      margin-bottom: 4px;
    }

    .stat-value {
      font-size: 22px;
      font-weight: 700;
      color: #f8fafc;
    }

    .stat-sub {
      font-size: 12px;
      color: #64748b;
      margin-top: 2px;
    }

    .section-title {
      font-size: 18px;
      font-weight: 700;
      color: #f8fafc;
      margin-bottom: 16px;
    }

    .table-container {
      background: #1e293b;
      border-radius: 12px;
      border: 1px solid #334155;
      overflow: hidden;
    }

    .data-table {
      width: 100%;
      border-collapse: collapse;
    }

    .data-table th {
      padding: 12px 16px;
      text-align: left;
      font-size: 11px;
      font-weight: 600;
      color: #94a3b8;
      letter-spacing: 1px;
      text-transform: uppercase;
      background: #1e293b;
      border-bottom: 1px solid #334155;
    }

    .data-table td {
      padding: 14px 16px;
      font-size: 14px;
      color: #e2e8f0;
      border-bottom: 1px solid #1e293b;
    }

    .data-table tbody tr:hover {
      background: #334155;
    }

    .time-cell {
      color: #94a3b8;
      font-size: 13px;
    }

    .amount-cell {
      font-weight: 600;
      color: #22c55e;
    }

    .empty-state {
      text-align: center;
      color: #64748b;
      padding: 40px !important;
    }

    @media (max-width: 768px) {
      .stats-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class DashboardComponent implements OnInit {
  summary = signal<DashboardSummary>({
    todaysSales: 0,
    todaysBillCount: 0,
    currentStock: 0,
    soldToday: 0,
    todaysBills: []
  });

  constructor(private dashboardService: DashboardService) {}

  ngOnInit() {
    this.loadDashboard();
  }

  loadDashboard() {
    this.dashboardService.getDashboard().subscribe({
      next: (data) => this.summary.set(data),
      error: (err) => console.error('Failed to load dashboard', err)
    });
  }

  formatCurrency(value: number): string {
    return value.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  formatTime(dateTime: string): string {
    const date = new Date(dateTime);
    return date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false });
  }
}
