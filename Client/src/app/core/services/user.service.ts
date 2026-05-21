import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';

import { User, RegisterRequest, UpdateUserRequest } from '../models/user.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly apiUrl = `${environment.apiGatewayUrl}/api/User`;
  private http = inject(HttpClient);

  register(request: RegisterRequest): Observable<User> {
    return this.http.post<User>(`${this.apiUrl}/register`, request);
  }

  getAll(): Observable<User[]> {
    return this.http.get<any>(`${this.apiUrl}/getall`).pipe(
      map(responseData => this.normalizeUserList(responseData))
    );
  }

  getAllDoctors(): Observable<User[]> {
    return this.http.get<any>(`${this.apiUrl}/GetAllDoctor`).pipe(
      map(responseData => this.normalizeUserList(responseData))
    );
  }

  getAllLabTechnicians(): Observable<User[]> {
    return this.http.get<any>(`${this.apiUrl}/GetAllLabTechnicians`).pipe(
      map(responseData => this.normalizeUserList(responseData))
    );
  }

  getById(userId: string): Observable<User> {
    return this.http.get<User>(`${this.apiUrl}/${userId}`);
  }

  update(userId: string, request: UpdateUserRequest): Observable<User> {
    return this.http.put<User>(`${this.apiUrl}/${userId}`, request);
  }

  delete(userId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${userId}`).pipe(map(() => undefined));
  }

  private normalizeUserList(responseData: any): User[] {
    let rawList: any[];
    if (Array.isArray(responseData))            rawList = responseData;
    else if (responseData?.$values)             rawList = responseData.$values;
    else if (responseData?.value)               rawList = responseData.value;
    else if (responseData?.data)                rawList = responseData.data;
    else                                        rawList = [];

    return rawList.map(item => ({
      userId:   item.userId   ?? item.UserID   ?? item.UserId   ?? '',
      userName: item.userName ?? item.UserName ?? item.Username ?? '',
      email:    item.email    ?? item.Email    ?? '',
      role:     item.role     ?? item.Role     ?? '',
      status:   item.status   ?? item.Status   ?? '',
    } as User));
  }
}
