import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CustomerService } from '../../services/customer.service';
import { Customer } from '../../models/models';

@Component({
  selector: 'app-customers',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="customers-page">
      <h1 class="page-title">CUSTOMERS</h1>
      <p class="page-desc">MANAGE YOUR CUSTOMERS</p>

      <!-- Add Customer Form -->
      <div class="card">
        <h2 class="section-title">ADD CUSTOMER</h2>
        <form (ngSubmit)="addCustomer()" class="customer-form">
          <div class="form-row">
            <div class="form-group">
              <label>CUSTOMER NAME</label>
              <input type="text" [(ngModel)]="newCustomer.name" name="name"
                     placeholder="Enter customer name" required />
            </div>
            <div class="form-group">
              <label>PHONE NUMBER</label>
              <input type="tel" [(ngModel)]="newCustomer.phone" name="phone"
                     placeholder="Enter phone number" />
            </div>
          </div>
          <button type="submit" class="btn-primary" [disabled]="saving()">
            {{ saving() ? 'SAVING...' : 'ADD CUSTOMER' }}
          </button>
        </form>
      </div>

      <!-- Customer List -->
      <div class="card">
        <h2 class="section-title">Customer List</h2>
        <div class="search-box">
          <span class="material-icons search-icon">search</span>
          <input type="text" [(ngModel)]="searchTerm" placeholder="Search customers..."
                 (ngModelChange)="filterCustomers()" />
        </div>
        <div class="table-container">
          <table class="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Phone</th>
                <th>Total Orders</th>
                <th>Total Purchases</th>
                <th>Last Purchase</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              @for (customer of filteredCustomers(); track customer.id) {
                <tr>
                  <td class="name-cell">{{ customer.name }}</td>
                  <td>{{ customer.phone || '-' }}</td>
                  <td>{{ customer.totalOrders }}</td>
                  <td class="amount-cell">₹ {{ formatCurrency(customer.totalPurchases) }}</td>
                  <td class="time-cell">{{ customer.lastPurchaseDate || '-' }}</td>
                  <td>
                    <button class="btn-delete" (click)="deleteCustomer(customer.id!)">
                      <span class="material-icons">delete_outline</span>
                    </button>
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="6" class="empty-state">No customers found</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .customers-page { max-width: 1200px; }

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

    .customer-form {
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

    .search-box {
      position: relative;
      margin-bottom: 16px;
    }

    .search-box .search-icon {
      position: absolute;
      left: 12px;
      top: 50%;
      transform: translateY(-50%);
      color: #64748b;
      font-size: 20px;
    }

    .search-box input {
      width: 100%;
      background: #0f172a;
      border: 1px solid #334155;
      border-radius: 8px;
      padding: 12px 16px 12px 40px;
      color: #f8fafc;
      font-size: 14px;
      outline: none;
      box-sizing: border-box;
    }

    .search-box input:focus { border-color: #f97316; }
    .search-box input::placeholder { color: #475569; }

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

    .name-cell { font-weight: 600; }
    .amount-cell { font-weight: 600; color: #22c55e; }
    .time-cell { color: #94a3b8; font-size: 13px; }

    .btn-delete {
      background: transparent;
      border: none;
      color: #64748b;
      cursor: pointer;
      padding: 4px;
      border-radius: 4px;
      transition: all 0.2s;
      display: flex;
      align-items: center;
    }

    .btn-delete:hover { color: #ef4444; background: rgba(239, 68, 68, 0.1); }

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
export class CustomersComponent implements OnInit {
  newCustomer = { name: '', phone: '' };
  customers = signal<Customer[]>([]);
  filteredCustomers = signal<Customer[]>([]);
  searchTerm = '';
  saving = signal(false);

  constructor(private customerService: CustomerService) {}

  ngOnInit() {
    this.loadCustomers();
  }

  loadCustomers() {
    this.customerService.getAllCustomers().subscribe({
      next: (data) => {
        this.customers.set(data);
        this.filteredCustomers.set(data);
      },
      error: (err) => console.error('Failed to load customers', err)
    });
  }

  filterCustomers() {
    const term = this.searchTerm.toLowerCase();
    if (!term) {
      this.filteredCustomers.set(this.customers());
    } else {
      this.filteredCustomers.set(
        this.customers().filter(c =>
          c.name.toLowerCase().includes(term) ||
          (c.phone && c.phone.includes(term))
        )
      );
    }
  }

  addCustomer() {
    if (!this.newCustomer.name) return;

    this.saving.set(true);
    this.customerService.addCustomer({
      name: this.newCustomer.name,
      phone: this.newCustomer.phone
    }).subscribe({
      next: () => {
        this.newCustomer = { name: '', phone: '' };
        this.loadCustomers();
        this.saving.set(false);
      },
      error: (err) => {
        console.error('Failed to add customer', err);
        this.saving.set(false);
      }
    });
  }

  deleteCustomer(id: number) {
    if (!confirm('Are you sure you want to delete this customer?')) return;

    this.customerService.deleteCustomer(id).subscribe({
      next: () => this.loadCustomers(),
      error: (err) => console.error('Failed to delete customer', err)
    });
  }

  formatCurrency(value: number): string {
    return value.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
}
