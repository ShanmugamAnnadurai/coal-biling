import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Report } from '../models/models';
import { environment } from '../environment';

@Injectable({ providedIn: 'root' })
export class ReportService {
  private apiUrl = `${environment.apiBaseUrl}/api/reports`;

  constructor(private http: HttpClient) {}

  generateReport(fromDate: string, toDate: string): Observable<Report> {
    const params = new HttpParams()
      .set('fromDate', fromDate)
      .set('toDate', toDate);
    return this.http.get<Report>(this.apiUrl, { params });
  }
}
