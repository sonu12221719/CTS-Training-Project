import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';

import {
  Medicine, Dispense, IssuedPrescription,
  CreateMedicineRequest, UpdateStockRequest,
  UpdateMedicineStatusRequest, CreateDispenseRequest
} from '../models/pharmacy.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class PharmacyService {
  private readonly apiUrl = `${environment.apiGatewayUrl}/api/pharmacy`;
  private http = inject(HttpClient);

  createMedicine(request: CreateMedicineRequest): Observable<Medicine> {
    return this.http.post<Medicine>(`${this.apiUrl}/medicines`, request);
  }

  getMedicines(): Observable<Medicine[]> {
    return this.http.get<Medicine[]>(`${this.apiUrl}/medicines`);
  }

  getMedicineById(id: string): Observable<Medicine> {
    return this.http.get<Medicine>(`${this.apiUrl}/medicines/${id}`);
  }

  updateStock(id: string, request: UpdateStockRequest): Observable<Medicine> {
    return this.http.put<Medicine>(`${this.apiUrl}/medicines/${id}/stock`, request);
  }

  updateMedicineStatus(id: string, request: UpdateMedicineStatusRequest): Observable<Medicine> {
    return this.http.put<Medicine>(`${this.apiUrl}/medicines/${id}/status`, request);
  }

  reactivateMedicine(id: string): Observable<Medicine> {
    return this.http.put<Medicine>(`${this.apiUrl}/medicines/${id}/reactivate`, {});
  }

  removeMedicine(id: string): Observable<Medicine> {
    return this.http.delete<Medicine>(`${this.apiUrl}/medicines/${id}`);
  }

  hardDeleteMedicine(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/medicines/${id}/permanent`).pipe(map(() => undefined));
  }

  dispense(request: CreateDispenseRequest): Observable<Dispense> {
    return this.http.post<Dispense>(`${this.apiUrl}/dispense`, request);
  }

  getDispenses(): Observable<Dispense[]> {
    return this.http.get<Dispense[]>(`${this.apiUrl}/dispense`);
  }

  getDispenseById(id: string): Observable<Dispense> {
    return this.http.get<Dispense>(`${this.apiUrl}/dispense/${id}`);
  }

  getDispenseByPrescription(prescriptionId: string): Observable<Dispense> {
    return this.http.get<Dispense>(`${this.apiUrl}/dispense/prescription/${prescriptionId}`);
  }

  getIssuedPrescriptions(): Observable<IssuedPrescription[]> {
    return this.http.get<IssuedPrescription[]>(`${this.apiUrl}/prescriptions/issued`);
  }
}
