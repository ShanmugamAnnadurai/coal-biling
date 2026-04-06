import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { SyncStatus } from '../models/models';
import { environment } from '../environment';

@Injectable({ providedIn: 'root' })
export class SyncService {
  private apiUrl = `${environment.apiBaseUrl}/api/sync`;

  constructor(private http: HttpClient) {}

  getStatus(): Observable<SyncStatus> {
    return this.http.get<SyncStatus>(`${this.apiUrl}/status`);
  }

  triggerSync(): Observable<SyncStatus> {
    return this.http.post<SyncStatus>(`${this.apiUrl}/trigger`, {});
  }

  forceDownload(): Observable<SyncStatus> {
    return this.http.post<SyncStatus>(`${this.apiUrl}/download`, {});
  }
}
