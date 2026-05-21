import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';

import { Appointment, Schedule, CreateAppointmentRequest, RescheduleRequest, CreateScheduleRequest } from '../models/appointment.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AppointmentService {
  private readonly base = `${environment.apiGatewayUrl}/api`;
  private http = inject(HttpClient);

  // Appointments

  book(request: CreateAppointmentRequest): Observable<Appointment> {
    return this.http.post<Appointment>(`${this.base}/appointments`, request);
  }

  getAll(): Observable<Appointment[]> {
    return this.http.get<Appointment[]>(`${this.base}/appointments`);
  }

  getById(id: string): Observable<Appointment> {
    return this.http.get<Appointment>(`${this.base}/appointments/${id}`);
  }

  reschedule(id: string, request: RescheduleRequest): Observable<Appointment> {
    return this.http.put<Appointment>(`${this.base}/appointments/${id}/reschedule`, request);
  }

  cancel(id: string): Observable<void> {
    return this.http.put<void>(`${this.base}/appointments/${id}/cancel`, {}).pipe(map(() => undefined));
  }

  complete(id: string): Observable<void> {
    return this.http.put<void>(`${this.base}/appointments/${id}/complete`, {}).pipe(map(() => undefined));
  }

  deleteAppointment(id: string): Observable<void> {
    return this.http.delete<void>(`${this.base}/appointments/${id}`).pipe(map(() => undefined));
  }

  updateNotes(id: string, notes: string): Observable<void> {
    return this.http.patch<void>(`${this.base}/appointments/${id}/notes`, { notes }).pipe(map(() => undefined));
  }

  updateStatus(id: string, status: number): Observable<void> {
    return this.http.put<void>(`${this.base}/appointments/${id}/status`, { status }).pipe(map(() => undefined));
  }

  createSchedule(request: CreateScheduleRequest): Observable<void> {
    return this.http.post<void>(`${this.base}/schedules`, request).pipe(map(() => undefined));
  }

  getMyScheduleForDate(date: string): Observable<Schedule[]> {
    const formattedDate = new Date(date).toISOString().split('T')[0];
    return this.http.get<any>(`${this.base}/schedules/mine?date=${formattedDate}`).pipe(
      map(responseData => this.normalizeScheduleList(responseData))
    );
  }

  getSchedules(doctorId: string, date: string): Observable<Schedule[]> {
    const formattedDate = new Date(date).toISOString().split('T')[0];
    const url = `${this.base}/schedules/${doctorId}/?date=${formattedDate}`;

    return this.http.get<any>(url).pipe(
      map(responseData => this.normalizeScheduleList(responseData))
    );
  }

  private normalizeScheduleList(responseData: any): Schedule[] {
    let rawList: any[];
    if (Array.isArray(responseData))            rawList = responseData;
    else if (responseData?.$values)             rawList = responseData.$values;
    else if (responseData?.value)               rawList = responseData.value;
    else if (responseData?.data)                rawList = responseData.data;
    else                                        rawList = [];

    return rawList.map(item => ({
      scheduleID:   item.scheduleID   ?? item.ScheduleID   ?? '',
      doctorID:     item.doctorID     ?? item.DoctorID     ?? '',
      date:         item.date         ?? item.Date         ?? '',
      timeSlot:     item.timeSlot     ?? item.TimeSlot     ?? '',
      availability: item.availability ?? item.Availability
    } as Schedule));
  }
}
