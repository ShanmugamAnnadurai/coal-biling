import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { StockMovement } from '../models/models';
import { environment } from '../environment';

@Injectable({ providedIn: 'root' })
export class StockService {
  private apiUrl = `${environment.apiBaseUrl}/api/stock`;

  constructor(private http: HttpClient) {}

  recordMovement(movement: Partial<StockMovement>): Observable<StockMovement> {
    return this.http.post<StockMovement>(`${this.apiUrl}/movement`, movement);
  }

  getMovements(days: number = 7): Observable<StockMovement[]> {
    const params = new HttpParams().set('days', days.toString());
    return this.http.get<StockMovement[]>(`${this.apiUrl}/movements`, { params });
  }

  getStockBalance(): Observable<{ currentStock: number }> {
    return this.http.get<{ currentStock: number }>(`${this.apiUrl}/balance`);
  }

  getSoldToday(): Observable<{ soldToday: number }> {
    return this.http.get<{ soldToday: number }>(`${this.apiUrl}/sold-today`);
  }
}
