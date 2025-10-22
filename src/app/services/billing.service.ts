import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Invoice, InvoiceCreate, PrintResult } from '../models/invoice.model';
import { v4 as uuidv4 } from 'uuid';

@Injectable({
  providedIn: 'root',
})
export class BillingService {
  private apiUrl = '/billing/invoices';
  private orchestratorUrl = '/nf';

  constructor(private http: HttpClient) {}

  createInvoice(invoice: InvoiceCreate): Observable<Invoice> {
    return this.http.post<Invoice>(this.apiUrl, invoice);
  }

  getInvoiceById(id: string): Observable<Invoice> {
    return this.http.get<Invoice>(`${this.apiUrl}/${id}`);
  }

  printInvoice(invoice: InvoiceCreate): Observable<PrintResult> {
    const idempotencyKey = uuidv4();
    const requestBody = {
      invoice: invoice,
      idempotencyKey: idempotencyKey,
    };

    return this.http.post<PrintResult>(`${this.orchestratorUrl}/print`, requestBody);
  }
}
