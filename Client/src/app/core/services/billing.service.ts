import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';

import {
  Bill, Payment, InsuranceClaim,
  CreateBillRequest, UpdateBillStatusRequest,
  CreatePaymentRequest, CreateClaimRequest, UpdateClaimStatusRequest
} from '../models/billing.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class BillingService {
  private readonly apiUrl = `${environment.apiGatewayUrl}/api/billing`;
  private http = inject(HttpClient);

  createBill(request: CreateBillRequest): Observable<Bill> {
    return this.http.post<Bill>(`${this.apiUrl}/bills`, request);
  }

  getBills(): Observable<Bill[]> {
    return this.http.get<Bill[]>(`${this.apiUrl}/bills`);
  }

  getBillById(id: string): Observable<Bill> {
    return this.http.get<Bill>(`${this.apiUrl}/bills/${id}`);
  }

  getBillsByPatient(patientId: string): Observable<Bill[]> {
    return this.http.get<Bill[]>(`${this.apiUrl}/bills/patient/${patientId}`);
  }

  updateBillStatus(id: string, request: UpdateBillStatusRequest): Observable<Bill> {
    return this.http.put<Bill>(`${this.apiUrl}/bills/${id}/status`, request);
  }

  makePayment(request: CreatePaymentRequest): Observable<Payment> {
    return this.http.post<Payment>(`${this.apiUrl}/payments`, request);
  }

  getPaymentById(id: string): Observable<Payment> {
    return this.http.get<Payment>(`${this.apiUrl}/payments/${id}`);
  }

  getPaymentsByBill(billId: string): Observable<Payment[]> {
    return this.http.get<Payment[]>(`${this.apiUrl}/payments/bill/${billId}`);
  }

  createClaim(request: CreateClaimRequest): Observable<InsuranceClaim> {
    return this.http.post<InsuranceClaim>(`${this.apiUrl}/claims`, request);
  }

  getClaimById(id: string): Observable<InsuranceClaim> {
    return this.http.get<InsuranceClaim>(`${this.apiUrl}/claims/${id}`);
  }

  updateClaimStatus(id: string, request: UpdateClaimStatusRequest): Observable<InsuranceClaim> {
    return this.http.put<InsuranceClaim>(`${this.apiUrl}/claims/${id}/status`, request);
  }
}
