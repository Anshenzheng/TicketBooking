import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Ticket {
  id: number;
  name: string;
  description: string;
  price: number;
  defaultStock: number;
  active: boolean;
}

export interface TimeSlot {
  id: number;
  date: string;
  startTime: string;
  endTime: string;
  totalStock: number;
  remainingStock: number;
  bookedCount: number;
  available: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class TicketService {
  private apiUrl = 'http://localhost:8080/api/public';
  private adminApiUrl = 'http://localhost:8080/api/admin';

  constructor(private http: HttpClient) { }

  getAllTickets(): Observable<Ticket[]> {
    return this.http.get<Ticket[]>(`${this.apiUrl}/tickets`);
  }

  getAllTicketsAdmin(): Observable<Ticket[]> {
    return this.http.get<Ticket[]>(`${this.adminApiUrl}/tickets`);
  }

  getTicketById(id: number): Observable<Ticket> {
    return this.http.get<Ticket>(`${this.apiUrl}/tickets/${id}`);
  }

  getTimeSlots(ticketId: number, date?: string): Observable<TimeSlot[]> {
    const url = date 
      ? `${this.apiUrl}/tickets/${ticketId}/timeslots?date=${date}`
      : `${this.apiUrl}/tickets/${ticketId}/timeslots`;
    return this.http.get<TimeSlot[]>(url);
  }

  createTicket(ticket: Partial<Ticket>): Observable<any> {
    return this.http.post(`${this.adminApiUrl}/tickets`, ticket);
  }

  updateTicket(id: number, ticket: Partial<Ticket>): Observable<any> {
    return this.http.put(`${this.adminApiUrl}/tickets/${id}`, ticket);
  }

  generateTimeSlots(ticketId: number): Observable<any> {
    return this.http.post(`${this.adminApiUrl}/tickets/${ticketId}/generate-timeslots`, {});
  }

  getAllTimeSlots(ticketId: number): Observable<TimeSlot[]> {
    return this.http.get<TimeSlot[]>(`${this.adminApiUrl}/tickets/${ticketId}/timeslots`);
  }

  createTimeSlot(ticketId: number, timeSlotData: any): Observable<any> {
    return this.http.post(`${this.adminApiUrl}/tickets/${ticketId}/timeslots`, timeSlotData);
  }
}
