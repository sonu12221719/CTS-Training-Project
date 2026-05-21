import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { HttpClient, HttpResponse } from '@angular/common/http';

import {
  LabTest, LabReport,
  CreateLabTestRequest, AssignTechnicianRequest,
  UpdateTestStatusRequest, CreateLabReportRequest
} from '../models/lab.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class LabService {
  private readonly apiUrl = `${environment.apiGatewayUrl}/api/lab`;
  private http = inject(HttpClient);

  createTest(request: CreateLabTestRequest): Observable<LabTest> {
    return this.http.post<LabTest>(`${this.apiUrl}/tests`, request);
  }

  getTests(): Observable<LabTest[]> {
    return this.http.get<LabTest[]>(`${this.apiUrl}/tests`);
  }

  getTestById(id: string): Observable<LabTest> {
    return this.http.get<LabTest>(`${this.apiUrl}/tests/${id}`);
  }

  getTestsByPatient(patientId: string): Observable<LabTest[]> {
    return this.http.get<LabTest[]>(`${this.apiUrl}/tests/patient/${patientId}`);
  }

  getTestsByTechnician(technicianId: string): Observable<LabTest[]> {
    return this.http.get<LabTest[]>(`${this.apiUrl}/tests/technician/${technicianId}`);
  }

  assignTechnician(id: string, request: AssignTechnicianRequest): Observable<LabTest> {
    return this.http.put<LabTest>(`${this.apiUrl}/tests/${id}/assign`, request);
  }

  updateStatus(id: string, request: UpdateTestStatusRequest): Observable<LabTest> {
    return this.http.put<LabTest>(`${this.apiUrl}/tests/${id}/status`, request);
  }

  uploadReport(testId: string, request: CreateLabReportRequest): Observable<LabReport> {
    const formData = new FormData();
    formData.append('File', request.file);
    if (request.notes) formData.append('Notes', request.notes);

    return this.http.post<LabReport>(`${this.apiUrl}/tests/${testId}/report`, formData);
  }

  getReport(testId: string): Observable<LabReport> {
    return this.http.get<LabReport>(`${this.apiUrl}/tests/${testId}/report`);
  }

  downloadReport(testId: string): Observable<{ blob: Blob; filename: string }> {
    return this.http.get(`${this.apiUrl}/tests/${testId}/report/download`, {
      responseType: 'blob',
      observe: 'response'
    }).pipe(map((response: HttpResponse<Blob>) => ({
      blob: response.body as Blob,
      filename: extractFilename(response.headers.get('content-disposition')) || `lab-report-${testId}`
    })));
  }
}

function extractFilename(header: unknown): string | null {
  if (typeof header !== 'string') return null;
  const star = /filename\*=UTF-8''([^;]+)/i.exec(header);
  if (star) {
    try { return decodeURIComponent(star[1]); } catch {  }
  }
  const plain = /filename="?([^";]+)"?/i.exec(header);
  return plain ? plain[1] : null;
}
