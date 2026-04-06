import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Bill } from '../models/models';
import { environment } from '../environment';

@Injectable({ providedIn: 'root' })
export class BillService {
  private apiUrl = `${environment.apiBaseUrl}/api/bills`;

  constructor(private http: HttpClient) {}

  createBill(bill: Partial<Bill>): Observable<Bill> {
    return this.http.post<Bill>(this.apiUrl, bill);
  }

  getBills(days: number = 7): Observable<Bill[]> {
    const params = new HttpParams().set('days', days.toString());
    return this.http.get<Bill[]>(this.apiUrl, { params });
  }

  getAllBills(): Observable<Bill[]> {
    return this.http.get<Bill[]>(`${this.apiUrl}/all`);
  }

  getTodaysBills(): Observable<Bill[]> {
    return this.http.get<Bill[]>(`${this.apiUrl}/today`);
  }

  deleteBill(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
