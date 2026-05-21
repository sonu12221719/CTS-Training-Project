import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';

import { Patient, PatientDocument, DocType, DOC_TYPE_OPTIONS, CreatePatientRequest, UpdatePatientRequest } from '../models/patient.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class PatientService {
  private readonly apiUrl = `${environment.apiGatewayUrl}/api`;
  private http = inject(HttpClient);

  private toGenderString(raw: any): string {
    if (raw === 1 || raw === '1') return 'Male';
    if (raw === 2 || raw === '2') return 'Female';
    if (raw === 3 || raw === '3') return 'Other';
    if (raw === 'Male' || raw === 'Female' || raw === 'Other') return raw;
    return 'Male';
  }

  private normalizePatient(item: any): Patient {
    const rawGender = item.gender ?? item.Gender;
    const rawId     = item.patientID ?? item.PatientID;
    return {
      patientID:   rawId != null ? String(rawId) : '',
      name:        item.name        ?? item.Name         ?? '',
      email:       item.email       ?? item.Email        ?? '',
      dob:         item.dob         ?? item.DOB          ?? item.Dob         ?? '',
      gender:      this.toGenderString(rawGender) as any,
      address:     item.address     ?? item.Address      ?? '',
      phone:       item.phone       ?? item.Phone        ?? '',
      insuranceID: item.insuranceID != null
                     ? String(item.insuranceID)
                     : (item.InsuranceID != null ? String(item.InsuranceID) : undefined),
      status:      item.status      ?? item.Status       ?? false,
    } as Patient;
  }

  private extractSingle(responseData: any): any {
    if (responseData?.data && !Array.isArray(responseData.data)) return responseData.data;
    if (responseData?.value && !Array.isArray(responseData.value)) return responseData.value;
    if (responseData?.result && !Array.isArray(responseData.result)) return responseData.result;
    return responseData;
  }

  private extractList(responseData: any): any[] {
    if (Array.isArray(responseData))            return responseData;
    if (Array.isArray(responseData?.$values))   return responseData.$values;
    if (Array.isArray(responseData?.value))     return responseData.value;
    if (Array.isArray(responseData?.data))      return responseData.data;
    if (responseData?.data && typeof responseData.data === 'object') return [responseData.data];
    return [];
  }

  private toDocType(raw: any): DocType {
    if (raw == null) return DocType.Other;
    if (typeof raw === 'string') {
      if (raw === 'ID') return DocType.IDProof;
      const byName = DOC_TYPE_OPTIONS.find(o => o.value === raw);
      if (byName) return byName.value;
      const n = Number(raw);
      if (!Number.isNaN(n)) {
        const byCode = DOC_TYPE_OPTIONS.find(o => o.code === n);
        if (byCode) return byCode.value;
      }
    }
    if (typeof raw === 'number') {
      const byCode = DOC_TYPE_OPTIONS.find(o => o.code === raw);
      if (byCode) return byCode.value;
    }
    return DocType.Other;
  }

  private toDocTypeCode(type: DocType): number {
    return DOC_TYPE_OPTIONS.find(o => o.value === type)?.code ?? 5;
  }

  private normalizeDocument(item: any): PatientDocument {
    return {
      documentId: item.documentId ?? item.DocumentId ?? item.DocumentID ?? item.documentID ?? '',
      patientId:  item.patientId  ?? item.PatientId  ?? item.PatientID  ?? item.patientID  ?? '',
      fileUri:    item.fileUri    ?? item.FileUri    ?? item.FileURI    ?? item.fileURI    ?? '',
      fileName:   item.fileName   ?? item.FileName   ?? '',
      docType:    this.toDocType(item.docType ?? item.DocType),
      uploadedAt: item.uploadedAt ?? item.UploadedAt ?? item.uploadedDate ?? item.UploadedDate ?? '',
    };
  }

  create(request: CreatePatientRequest): Observable<Patient> {
    return this.http.post<any>(`${this.apiUrl}/Patient`, request).pipe(
      map(data => this.normalizePatient(this.extractSingle(data)))
    );
  }

  getAll(): Observable<Patient[]> {
    return this.http.get<any>(`${this.apiUrl}/Patient`).pipe(
      map(data => this.extractList(data).map(item => this.normalizePatient(item)))
    );
  }

  getById(patientId: string): Observable<Patient> {
    return this.http.get<any>(`${this.apiUrl}/Patient/${patientId}`).pipe(
      map(data => this.normalizePatient(this.extractSingle(data)))
    );
  }

  update(patientId: string, request: UpdatePatientRequest): Observable<Patient> {
    const genderToInt: Record<string, number> = { Male: 1, Female: 2, Other: 3 };
    const payload: any = {
      patientID: patientId,
      ...(request.dob ? { dob: request.dob } : {}),
      ...(request.gender != null ? { gender: genderToInt[request.gender] ?? 1 } : {}),
      ...(request.address != null ? { address: request.address } : {}),
      ...(request.phone != null ? { phone: request.phone } : {}),
      ...(request.insuranceID != null ? { insuranceID: request.insuranceID } : {})
    };
    return this.http.put<any>(`${this.apiUrl}/Patient/${patientId}`, payload).pipe(
      map(data => this.normalizePatient(this.extractSingle(data)))
    );
  }

  delete(patientId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/Patient/${patientId}`).pipe(map(() => undefined));
  }

  getDocuments(): Observable<PatientDocument[]> {
    return this.http.get<any>(`${this.apiUrl}/PatientDocument`).pipe(
      map(data => this.extractList(data).map(item => this.normalizeDocument(item)))
    );
  }

  getDocumentById(documentId: string): Observable<PatientDocument> {
    return this.http.get<any>(`${this.apiUrl}/PatientDocument/${documentId}`).pipe(
      map(data => this.normalizeDocument(this.extractSingle(data)))
    );
  }

  getDocumentsByPatientId(patientId: string): Observable<PatientDocument[]> {
    return this.http.get<any>(`${this.apiUrl}/PatientDocument/GetDocumentByPatientId/${patientId}`).pipe(
      map(data => this.extractList(data).map(item => this.normalizeDocument(item)))
    );
  }

  deleteDocument(documentId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/PatientDocument/${documentId}`).pipe(map(() => undefined));
  }

  uploadDocument(file: File, docType: DocType): Observable<PatientDocument> {
    const form = new FormData();
    form.append('file', file, file.name);
    form.append('docType', String(this.toDocTypeCode(docType)));
    return this.http.post<any>(`${this.apiUrl}/PatientDocument`, form).pipe(
      map(data => this.normalizeDocument(this.extractSingle(data)))
    );
  }
}
