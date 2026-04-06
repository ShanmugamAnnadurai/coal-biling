import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { StockService } from '../../services/stock.service';
import { StockMovement } from '../../models/models';

@Component({
  selector: 'app-stock',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="stock-page">
      <h1 class="page-title">STOCK MANAGEMENT</h1>
      <p class="page-desc">TRACK INCOMING AND OUTGOING STOCK</p>

      <!-- Stock Balance -->
      <div class="stock-balance">
        <div class="balance-icon">
          <span class="material-icons">inventory</span>
        </div>
        <div class="balance-info">
          <span class="balance-label">CURRENT STOCK BALANCE</span>
          <span class="balance-value">{{ currentStock().toFixed(2) }} <small>TONS</small></span>
        </div>
      </div>

      <!-- Record Movement Form -->
      <div class="card">
        <h2 class="section-title">RECORD MOVEMENT</h2>
        <form (ngSubmit)="saveMovement()" class="movement-form">
          <div class="form-group">
            <label>MOVEMENT TYPE</label>
            <div class="type-toggle">
              <button type="button" [class.active]="newMovement.type === 'IN'"
                      (click)="newMovement.type = 'IN'" class="toggle-btn in">IN</button>
              <button type="button" [class.active]="newMovement.type === 'OUT'"
                      (click)="newMovement.type = 'OUT'" class="toggle-btn out">OUT</button>
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>QUANTITY (TONS)</label>
              <input type="number" [(ngModel)]="newMovement.quantity" name="quantity"
                     step="0.01" min="0.01" placeholder="0.00" required />
            </div>
            <div class="form-group">
              <label>DATE</label>
              <input type="date" [(ngModel)]="newMovement.date" name="date" required />
            </div>
          </div>
          <div class="form-group">
            <label>NOTES (OPTIONAL)</label>
            <input type="text" [(ngModel)]="newMovement.notes" name="notes"
                   placeholder="Enter notes..." />
          </div>
          <button type="submit" class="btn-primary" [disabled]="saving()">
            {{ saving() ? 'SAVING...' : 'SAVE MOVEMENT' }}
          </button>
        </form>
      </div>

      <!-- Movement History -->
      <div class="card">
        <h2 class="section-title">Movement History</h2>
        <div class="filter-tabs">
          <button [class.active]="filterDays() === 7" (click)="setFilter(7)">7 DAYS</button>
          <button [class.active]="filterDays() === 30" (click)="setFilter(30)">30 DAYS</button>
        </div>
        <div class="table-container">
          <table class="data-table">
            <thead>
              <tr>
                <th>Date & Time</th>
                <th>Type</th>
                <th>Quantity</th>
                <th>Notes</th>
              </tr>
            </thead>
            <tbody>
              @for (movement of movements(); track movement.id) {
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
                  <td colspan="4" class="empty-state">No movements found</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .stock-page { max-width: 1200px; }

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

    .stock-balance {
      background: linear-gradient(135deg, #1e40af 0%, #3b82f6 100%);
      border-radius: 12px;
      padding: 24px;
      display: flex;
      align-items: center;
      gap: 16px;
      margin-bottom: 24px;
    }

    .balance-icon {
      width: 56px;
      height: 56px;
      border-radius: 12px;
      background: rgba(255, 255, 255, 0.15);
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .balance-icon .material-icons {
      font-size: 28px;
      color: white;
    }

    .balance-info {
      display: flex;
      flex-direction: column;
    }

    .balance-label {
      font-size: 12px;
      font-weight: 600;
      color: rgba(255, 255, 255, 0.7);
      letter-spacing: 2px;
    }

    .balance-value {
      font-size: 32px;
      font-weight: 800;
      color: white;
    }

    .balance-value small {
      font-size: 14px;
      font-weight: 600;
      opacity: 0.7;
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

    .movement-form {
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
    .form-group input::placeholder { color: #475569; }

    .type-toggle {
      display: flex;
      gap: 8px;
    }

    .toggle-btn {
      flex: 1;
      padding: 12px;
      border-radius: 8px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s;
      border: 2px solid #334155;
      background: #0f172a;
      color: #94a3b8;
      letter-spacing: 1px;
    }

    .toggle-btn.in.active {
      background: rgba(34, 197, 94, 0.15);
      border-color: #22c55e;
      color: #22c55e;
    }

    .toggle-btn.out.active {
      background: rgba(239, 68, 68, 0.15);
      border-color: #ef4444;
      color: #ef4444;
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
    }
  `]
})
export class StockComponent implements OnInit {
  newMovement = {
    type: 'IN' as 'IN' | 'OUT',
    quantity: 0,
    date: new Date().toISOString().split('T')[0],
    notes: ''
  };

  movements = signal<StockMovement[]>([]);
  currentStock = signal(0);
  filterDays = signal(7);
  saving = signal(false);

  constructor(private stockService: StockService) {}

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    this.loadMovements();
    this.loadBalance();
  }

  loadMovements() {
    this.stockService.getMovements(this.filterDays()).subscribe({
      next: (data) => this.movements.set(data),
      error: (err) => console.error('Failed to load movements', err)
    });
  }

  loadBalance() {
    this.stockService.getStockBalance().subscribe({
      next: (data) => this.currentStock.set(data.currentStock),
      error: (err) => console.error('Failed to load stock balance', err)
    });
  }

  setFilter(days: number) {
    this.filterDays.set(days);
    this.loadMovements();
  }

  saveMovement() {
    if (this.newMovement.quantity <= 0 || !this.newMovement.date) return;

    this.saving.set(true);
    this.stockService.recordMovement({
      type: this.newMovement.type,
      quantity: this.newMovement.quantity,
      date: this.newMovement.date,
      notes: this.newMovement.notes
    }).subscribe({
      next: () => {
        this.newMovement = {
          type: 'IN',
          quantity: 0,
          date: new Date().toISOString().split('T')[0],
          notes: ''
        };
        this.loadData();
        this.saving.set(false);
      },
      error: (err) => {
        console.error('Failed to save movement', err);
        this.saving.set(false);
      }
    });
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
