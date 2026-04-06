import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BillService } from '../../services/bill.service';
import { Bill } from '../../models/models';

@Component({
  selector: 'app-billing',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="billing">
      <h1 class="page-title">BILLING</h1>
      <p class="page-desc">CREATE BILLS AND MANAGE INVOICES</p>

      <!-- New Bill Form -->
      <div class="card form-card">
        <h2 class="section-title">NEW BILL</h2>
        <form (ngSubmit)="saveBill()" class="bill-form">
          <div class="form-group">
            <label>CUSTOMER NAME</label>
            <input type="text" [(ngModel)]="newBill.customerName" name="customerName"
                   placeholder="Enter customer name" required />
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>QUANTITY (TONS)</label>
              <input type="number" [(ngModel)]="newBill.quantity" name="quantity"
                     step="0.01" min="0.01" placeholder="0.00" required
                     (ngModelChange)="calculateTotal()" />
            </div>
            <div class="form-group">
              <label>PRICE PER TON (₹)</label>
              <input type="number" [(ngModel)]="newBill.pricePerTon" name="pricePerTon"
                     step="100" min="1" placeholder="0" required
                     (ngModelChange)="calculateTotal()" />
            </div>
          </div>
          <div class="total-display">
            <span class="total-label">TOTAL AMOUNT</span>
            <span class="total-value">₹{{ formatCurrency(totalAmount()) }}</span>
          </div>
          <button type="submit" class="btn-primary" [disabled]="saving()">
            {{ saving() ? 'SAVING...' : 'SAVE BILL' }}
          </button>
        </form>
      </div>

      <!-- Billing History -->
      <div class="card">
        <h2 class="section-title">Billing History</h2>
        <div class="filter-tabs">
          <button [class.active]="filterDays() === 7" (click)="setFilter(7)">7 DAYS</button>
          <button [class.active]="filterDays() === 30" (click)="setFilter(30)">30 DAYS</button>
        </div>
        <div class="table-container">
          <table class="data-table">
            <thead>
              <tr>
                <th>Date & Time</th>
                <th>Customer</th>
                <th>Quantity</th>
                <th>Price/Ton</th>
                <th>Total</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              @for (bill of bills(); track bill.id) {
                <tr>
                  <td class="time-cell">{{ formatDateTime(bill.dateTime!) }}</td>
                  <td>{{ bill.customerName }}</td>
                  <td>{{ bill.quantity.toFixed(2) }} t</td>
                  <td>₹ {{ formatCurrency(bill.pricePerTon) }}</td>
                  <td class="amount-cell">₹ {{ formatCurrency(bill.totalAmount) }}</td>
                  <td>
                    <button class="btn-print" (click)="printBill(bill)">Print</button>
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="6" class="empty-state">No bills found</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .billing { max-width: 1200px; }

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

    .section-title {
      font-size: 16px;
      font-weight: 700;
      color: #f8fafc;
      margin-bottom: 20px;
      letter-spacing: 1px;
    }

    .bill-form {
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

    .form-group input:focus {
      border-color: #f97316;
    }

    .form-group input::placeholder {
      color: #475569;
    }

    .total-display {
      background: #0f172a;
      border-radius: 8px;
      padding: 16px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .total-label {
      font-size: 12px;
      font-weight: 600;
      color: #94a3b8;
      letter-spacing: 1px;
    }

    .total-value {
      font-size: 24px;
      font-weight: 700;
      color: #22c55e;
    }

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

    .filter-tabs {
      display: flex;
      gap: 8px;
      margin-bottom: 16px;
    }

    .filter-tabs button {
      background: #0f172a;
      border: 1px solid #334155;
      color: #94a3b8;
      padding: 8px 16px;
      border-radius: 6px;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      letter-spacing: 1px;
      transition: all 0.2s;
    }

    .filter-tabs button.active {
      background: #f97316;
      border-color: #f97316;
      color: white;
    }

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

    .btn-print {
      background: transparent;
      border: 1px solid #334155;
      color: #94a3b8;
      padding: 6px 12px;
      border-radius: 6px;
      font-size: 12px;
      cursor: pointer;
      transition: all 0.2s;
    }

    .btn-print:hover {
      border-color: #f97316;
      color: #f97316;
    }

    .empty-state {
      text-align: center;
      color: #64748b;
      padding: 40px !important;
    }

    @media (max-width: 768px) {
      .form-row { grid-template-columns: 1fr; }
    }
  `]
})
export class BillingComponent implements OnInit {
  newBill = { customerName: '', quantity: 0, pricePerTon: 0 };
  bills = signal<Bill[]>([]);
  filterDays = signal(7);
  saving = signal(false);
  totalAmount = computed(() => this.newBill.quantity * this.newBill.pricePerTon);

  constructor(private billService: BillService) {}

  ngOnInit() {
    this.loadBills();
  }

  loadBills() {
    this.billService.getBills(this.filterDays()).subscribe({
      next: (data) => this.bills.set(data),
      error: (err) => console.error('Failed to load bills', err)
    });
  }

  setFilter(days: number) {
    this.filterDays.set(days);
    this.loadBills();
  }

  calculateTotal() {
    // Angular signal computed handles this automatically
  }

  saveBill() {
    if (!this.newBill.customerName || this.newBill.quantity <= 0 || this.newBill.pricePerTon <= 0) return;

    this.saving.set(true);
    this.billService.createBill({
      customerName: this.newBill.customerName,
      quantity: this.newBill.quantity,
      pricePerTon: this.newBill.pricePerTon,
      totalAmount: this.newBill.quantity * this.newBill.pricePerTon
    }).subscribe({
      next: () => {
        this.newBill = { customerName: '', quantity: 0, pricePerTon: 0 };
        this.loadBills();
        this.saving.set(false);
      },
      error: (err) => {
        console.error('Failed to save bill', err);
        this.saving.set(false);
      }
    });
  }

  printBill(bill: Bill) {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    printWindow.document.write(`
      <html>
      <head>
        <title>Coal Shop - Invoice</title>
        <style>
          body { font-family: 'Inter', sans-serif; padding: 40px; color: #1e293b; }
          .header { text-align: center; border-bottom: 2px solid #f97316; padding-bottom: 16px; margin-bottom: 24px; }
          .header h1 { font-size: 24px; color: #f97316; margin: 0; }
          .details { margin-bottom: 24px; }
          .details p { margin: 8px 0; font-size: 14px; }
          .amount { font-size: 28px; font-weight: bold; color: #22c55e; text-align: center; padding: 20px; background: #f0fdf4; border-radius: 8px; }
          .label { color: #64748b; font-weight: 600; }
          @media print { body { padding: 20px; } }
        </style>
      </head>
      <body>
        <div class="header"><h1>COAL SHOP</h1><p>Invoice</p></div>
        <div class="details">
          <p><span class="label">Date:</span> ${this.formatDateTime(bill.dateTime!)}</p>
          <p><span class="label">Customer:</span> ${bill.customerName}</p>
          <p><span class="label">Quantity:</span> ${bill.quantity.toFixed(2)} tons</p>
          <p><span class="label">Price per Ton:</span> ₹${this.formatCurrency(bill.pricePerTon)}</p>
        </div>
        <div class="amount">Total: ₹${this.formatCurrency(bill.totalAmount)}</div>
        <script>window.print();</script>
      </body>
      </html>
    `);
    printWindow.document.close();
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
