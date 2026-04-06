import { Component, OnInit, OnDestroy, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { SyncService } from '../../services/sync.service';
import { SyncStatus } from '../../models/models';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <aside class="sidebar">
      <div class="sidebar-header">
        <span class="material-icons logo-icon">local_fire_department</span>
        <h1>COAL SHOP</h1>
      </div>
      <nav class="sidebar-nav">
        <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}" class="nav-item">
          <span class="material-icons">dashboard</span>
          <span>Dashboard</span>
        </a>
        <a routerLink="/billing" routerLinkActive="active" class="nav-item">
          <span class="material-icons">receipt_long</span>
          <span>Billing</span>
        </a>
        <a routerLink="/stock" routerLinkActive="active" class="nav-item">
          <span class="material-icons">inventory_2</span>
          <span>Stock</span>
        </a>
        <a routerLink="/customers" routerLinkActive="active" class="nav-item">
          <span class="material-icons">people</span>
          <span>Customers</span>
        </a>
        <a routerLink="/reports" routerLinkActive="active" class="nav-item">
          <span class="material-icons">assessment</span>
          <span>Reports</span>
        </a>
      </nav>
      @if (syncStatus()) {
        <div class="sync-section">
          <div class="sync-indicator">
            <span class="sync-dot" [class]="syncDotClass()"></span>
            <span class="sync-label">{{ syncLabel() }}</span>
          </div>
          @if (syncStatus()!.enabled && syncStatus()!.available) {
            <button class="sync-btn" (click)="triggerSync()" [disabled]="syncing()">
              <span class="material-icons" [class.spinning]="syncing()">sync</span>
              <span>{{ syncing() ? 'Syncing...' : 'Sync Now' }}</span>
            </button>
          }
        </div>
      }
    </aside>
  `,
  styles: [`
    .sidebar {
      width: 260px;
      height: 100vh;
      background: #1e293b;
      position: fixed;
      left: 0;
      top: 0;
      display: flex;
      flex-direction: column;
      border-right: 1px solid #334155;
      z-index: 100;
    }

    .sidebar-header {
      padding: 24px;
      display: flex;
      align-items: center;
      gap: 12px;
      border-bottom: 1px solid #334155;
    }

    .logo-icon {
      font-size: 32px;
      color: #f97316;
    }

    .sidebar-header h1 {
      font-size: 20px;
      font-weight: 800;
      color: #f8fafc;
      letter-spacing: 2px;
      margin: 0;
    }

    .sidebar-nav {
      padding: 16px 12px;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .nav-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px 16px;
      border-radius: 8px;
      color: #94a3b8;
      text-decoration: none;
      font-size: 14px;
      font-weight: 500;
      transition: all 0.2s ease;
    }

    .nav-item:hover {
      background: #334155;
      color: #f8fafc;
    }

    .nav-item.active {
      background: #f97316;
      color: #ffffff;
    }

    .nav-item .material-icons {
      font-size: 20px;
    }

    @media (max-width: 768px) {
      .sidebar {
        width: 100%;
        height: auto;
        position: relative;
        flex-direction: row;
        overflow-x: auto;
      }
      .sidebar-header {
        display: none;
      }
      .sidebar-nav {
        flex-direction: row;
        padding: 8px;
      }
      .nav-item span:last-child {
        display: none;
      }
      .sync-section {
        display: none;
      }
    }

    .sync-section {
      margin-top: auto;
      padding: 16px;
      border-top: 1px solid #334155;
    }

    .sync-indicator {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 8px;
    }

    .sync-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      flex-shrink: 0;
    }

    .sync-dot.green { background: #22c55e; }
    .sync-dot.orange { background: #f97316; }
    .sync-dot.red { background: #ef4444; }
    .sync-dot.gray { background: #64748b; }

    .sync-label {
      font-size: 12px;
      color: #94a3b8;
    }

    .sync-btn {
      display: flex;
      align-items: center;
      gap: 6px;
      width: 100%;
      padding: 8px 12px;
      border: 1px solid #334155;
      border-radius: 6px;
      background: transparent;
      color: #94a3b8;
      font-size: 12px;
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .sync-btn:hover:not(:disabled) {
      background: #334155;
      color: #f8fafc;
    }

    .sync-btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .sync-btn .material-icons {
      font-size: 16px;
    }

    .spinning {
      animation: spin 1s linear infinite;
    }

    @keyframes spin {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }
  `]
})
export class SidebarComponent implements OnInit, OnDestroy {
  syncStatus = signal<SyncStatus | null>(null);
  syncing = signal(false);
  private pollInterval: any;

  constructor(private syncService: SyncService) {}

  ngOnInit() {
    this.loadSyncStatus();
    this.pollInterval = setInterval(() => this.loadSyncStatus(), 30000);
  }

  ngOnDestroy() {
    if (this.pollInterval) clearInterval(this.pollInterval);
  }

  loadSyncStatus() {
    this.syncService.getStatus().subscribe({
      next: (status) => this.syncStatus.set(status),
      error: () => {} // silently ignore if backend is down
    });
  }

  triggerSync() {
    this.syncing.set(true);
    this.syncService.triggerSync().subscribe({
      next: (status) => {
        this.syncStatus.set(status);
        this.syncing.set(false);
      },
      error: () => this.syncing.set(false)
    });
  }

  syncDotClass(): string {
    const s = this.syncStatus();
    if (!s || !s.enabled) return 'gray';
    if (!s.available) return 'gray';
    if (s.lastError) return 'red';
    if (s.dirty) return 'orange';
    if (s.synced) return 'green';
    return 'gray';
  }

  syncLabel(): string {
    const s = this.syncStatus();
    if (!s || !s.enabled) return 'Sync disabled';
    if (!s.available) return 'Drive unavailable';
    if (s.lastError) return 'Sync error';
    if (s.dirty) return 'Changes pending';
    if (s.synced) return 'Synced';
    return 'Not synced';
  }
}
