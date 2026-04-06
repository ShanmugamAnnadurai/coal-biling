import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ReportService } from '../../services/report.service';
import { Report } from '../../models/models';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="reports-page">
      <h1 class="page-title">REPORTS</h1>
      <p class="page-desc">GENERATE AND EXPORT SALES & STOCK REPORTS</p>

      <!-- Date Range Selector -->
      <div class="card">
        <h2 class="section-title">SELECT DATE RANGE</h2>
        <form (ngSubmit)="generateReport()" class="range-form">
          <div class="form-row">
            <div class="form-group">
              <label>FROM DATE</label>
              <input type="date" [(ngModel)]="fromDate" name="fromDate" required />
            </div>
            <div class="form-group">
              <label>TO DATE</label>
              <input type="date" [(ngModel)]="toDate" name="toDate" required />
            </div>
          </div>
          <button type="submit" class="btn-primary" [disabled]="loading()">
            {{ loading() ? 'GENERATING...' : 'GENERATE REPORT' }}
          </button>
        </form>
      </div>

      <!-- Report Results -->
      @if (report()) {
        <div class="report-results">
          <!-- Summary Cards -->
          <div class="summary-grid">
            <div class="summary-card">
              <span class="summary-label">TOTAL SALES</span>
              <span class="summary-value sales">₹{{ formatCurrency(report()!.totalSales) }}</span>
            </div>
            <div class="summary-card">
              <span class="summary-label">TOTAL BILLS</span>
              <span class="summary-value">{{ report()!.totalBills }}</span>
            </div>
            <div class="summary-card">
              <span class="summary-label">QUANTITY SOLD</span>
              <span class="summary-value">{{ report()!.totalQuantitySold.toFixed(2) }} t</span>
            </div>
            <div class="summary-card">
              <span class="summary-label">STOCK IN</span>
              <span class="summary-value in">{{ report()!.totalStockIn.toFixed(2) }} t</span>
            </div>
            <div class="summary-card">
              <span class="summary-label">STOCK OUT</span>
              <span class="summary-value out">{{ report()!.totalStockOut.toFixed(2) }} t</span>
            </div>
          </div>

          <!-- Bills Table -->
          <div class="card">
            <div class="card-header">
              <h2 class="section-title">Bills</h2>
              <button class="btn-export" (click)="exportCSV()">
                <span class="material-icons">download</span> Export CSV
              </button>
            </div>
            <div class="table-container">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Customer</th>
                    <th>Quantity</th>
                    <th>Price/Ton</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  @for (bill of report()!.bills; track bill.id) {
                    <tr>
                      <td class="time-cell">{{ formatDateTime(bill.dateTime!) }}</td>
                      <td>{{ bill.customerName }}</td>
                      <td>{{ bill.quantity.toFixed(2) }} t</td>
                      <td>₹ {{ formatCurrency(bill.pricePerTon) }}</td>
                      <td class="amount-cell">₹ {{ formatCurrency(bill.totalAmount) }}</td>
                    </tr>
                  } @empty {
                    <tr>
                      <td colspan="5" class="empty-state">No bills in this period</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>

          <!-- Stock Movements Table -->
          <div class="card">
            <h2 class="section-title">Stock Movements</h2>
            <div class="table-container">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Type</th>
                    <th>Quantity</th>
                    <th>Notes</th>
                  </tr>
                </thead>
                <tbody>
                  @for (movement of report()!.stockMovements; track movement.id) {
                    <tr>
                      <td class="time-cell">{{ formatDateTime(movement.dateTime!) }}</td>
                      <td>
                        <span class="type-badge" [class.in]="movement.type === 'IN'" [class.out]="movement.type === 'OUT'">
                          {{ movement.type }}
                        </span>
                      </td>
                      <td>{{ movement.quantity.toFixed(2) }} tons</td>
                      <td class="notes-cell">{{ movement.notes || '-' }}</td>
                    </tr>
                  } @empty {
                    <tr>
                      <td colspan="4" class="empty-state">No movements in this period</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .reports-page { max-width: 1200px; }

    .page-title {
      font-size: 28px;
      font-weight: 800;
      color: #f8fafc;
      margin-bottom: 4px;
      letter-spacing: 1px;
    }

    .page-desc {
      font-size: 13px;
      color: #64748b;
      margin-bottom: 32px;
      letter-spacing: 1px;
    }

    .card {
      background: #1e293b;
      border-radius: 12px;
      border: 1px solid #334155;
      padding: 24px;
      margin-bottom: 24px;
    }

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;
    }

    .card-header .section-title { margin-bottom: 0; }

    .section-title {
      font-size: 16px;
      font-weight: 700;
      color: #f8fafc;
      margin-bottom: 20px;
      letter-spacing: 1px;
    }

    .range-form {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
    }

    .form-group {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .form-group label {
      font-size: 11px;
      font-weight: 600;
      color: #94a3b8;
      letter-spacing: 1px;
    }

    .form-group input {
      background: #0f172a;
      border: 1px solid #334155;
      border-radius: 8px;
      padding: 12px 16px;
      color: #f8fafc;
      font-size: 14px;
      outline: none;
      transition: border-color 0.2s;
    }

    .form-group input:focus { border-color: #f97316; }

    .btn-primary {
      background: #f97316;
      color: white;
      border: none;
      border-radius: 8px;
      padding: 14px;
      font-size: 14px;
      font-weight: 600;
      letter-spacing: 1px;
      cursor: pointer;
      transition: background 0.2s;
    }

    .btn-primary:hover { background: #ea580c; }
    .btn-primary:disabled { opacity: 0.5; cursor: not-allowed; }

    .summary-grid {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      gap: 16px;
      margin-bottom: 24px;
    }

    .summary-card {
      background: #1e293b;
      border-radius: 12px;
      border: 1px solid #334155;
      padding: 20px;
      text-align: center;
    }

    .summary-label {
      display: block;
      font-size: 10px;
      font-weight: 600;
      color: #94a3b8;
      letter-spacing: 1px;
      margin-bottom: 8px;
    }

    .summary-value {
      font-size: 20px;
      font-weight: 700;
      color: #f8fafc;
    }

    .summary-value.sales { color: #22c55e; }
    .summary-value.in { color: #3b82f6; }
    .summary-value.out { color: #f97316; }

    .btn-export {
      display: flex;
      align-items: center;
      gap: 6px;
      background: transparent;
      border: 1px solid #334155;
      color: #94a3b8;
      padding: 8px 16px;
      border-radius: 6px;
      font-size: 13px;
      cursor: pointer;
      transition: all 0.2s;
    }

    .btn-export:hover {
      border-color: #22c55e;
      color: #22c55e;
    }

    .btn-export .material-icons { font-size: 16px; }

    .table-container { overflow-x: auto; }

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
      border-bottom: 1px solid #334155;
    }

    .data-table td {
      padding: 14px 16px;
      font-size: 14px;
      color: #e2e8f0;
      border-bottom: 1px solid rgba(51, 65, 85, 0.5);
    }

    .data-table tbody tr:hover { background: #334155; }

    .time-cell { color: #94a3b8; font-size: 13px; }
    .amount-cell { font-weight: 600; color: #22c55e; }
    .notes-cell { color: #94a3b8; }

    .type-badge {
      padding: 4px 10px;
      border-radius: 4px;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 1px;
    }

    .type-badge.in {
      background: rgba(34, 197, 94, 0.15);
      color: #22c55e;
    }

    .type-badge.out {
      background: rgba(239, 68, 68, 0.15);
      color: #ef4444;
    }

    .empty-state {
      text-align: center;
      color: #64748b;
      padding: 40px !important;
    }

    @media (max-width: 768px) {
      .form-row { grid-template-columns: 1fr; }
      .summary-grid { grid-template-columns: repeat(2, 1fr); }
    }
  `]
})
export class ReportsComponent {
  fromDate = '';
  toDate = '';
  report = signal<Report | null>(null);
  loading = signal(false);

  constructor(private reportService: ReportService) {}

  generateReport() {
    if (!this.fromDate || !this.toDate) return;

    this.loading.set(true);
    this.reportService.generateReport(this.fromDate, this.toDate).subscribe({
      next: (data) => {
        this.report.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Failed to generate report', err);
        this.loading.set(false);
      }
    });
  }

  exportCSV() {
    const r = this.report();
    if (!r) return;

    let csv = 'Date,Customer,Quantity (tons),Price/Ton,Total\n';
    for (const bill of r.bills) {
      csv += `${this.formatDateTime(bill.dateTime!)},${bill.customerName},${bill.quantity},${bill.pricePerTon},${bill.totalAmount}\n`;
    }

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `coal-report-${this.fromDate}-to-${this.toDate}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  }

  formatCurrency(value: number): string {
    return value.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  formatDateTime(dateTime: string): string {
    const date = new Date(dateTime);
    return date.toLocaleDateString('en-IN', {
      day: '2-digit', month: '2-digit', year: 'numeric'
    }) + ' ' + date.toLocaleTimeString('en-IN', {
      hour: '2-digit', minute: '2-digit', hour12: false
    });
  }
}
