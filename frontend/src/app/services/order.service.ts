import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Order {
  id: number;
  orderNo: string;
  ticketName: string;
  visitorName: string;
  visitorIdCard: string;
  visitorPhone: string;
  date: string;
  startTime: string;
  endTime: string;
  quantity: number;
  totalAmount: number;
  status: string;
  verifiedAt?: string;
  verifiedBy?: string;
  createdAt: string;
  username?: string;
  userId?: number;
}

export interface BookingRequest {
  ticketId: number;
  timeSlotId: number;
  visitorName: string;
  visitorIdCard: string;
  visitorPhone: string;
  quantity: number;
}

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private userApiUrl = 'http://localhost:8080/api/user';
  private adminApiUrl = 'http://localhost:8080/api/admin';

  constructor(private http: HttpClient) { }

  createBooking(request: BookingRequest): Observable<any> {
    return this.http.post(`${this.userApiUrl}/bookings`, request);
  }

  getMyOrders(): Observable<Order[]> {
    return this.http.get<Order[]>(`${this.userApiUrl}/bookings`);
  }

  getOrderById(id: number): Observable<Order> {
    return this.http.get<Order>(`${this.userApiUrl}/bookings/${id}`);
  }

  cancelOrder(id: number): Observable<any> {
    return this.http.put(`${this.userApiUrl}/bookings/${id}/cancel`, {});
  }

  getAllOrders(): Observable<Order[]> {
    return this.http.get<Order[]>(`${this.adminApiUrl}/bookings`);
  }

  getOrderByOrderNo(orderNo: string): Observable<Order> {
    return this.http.get<Order>(`${this.adminApiUrl}/bookings/orderNo/${orderNo}`);
  }

  verifyOrder(id: number): Observable<any> {
    return this.http.put(`${this.adminApiUrl}/bookings/${id}/verify`, {});
  }

  verifyOrderByOrderNo(orderNo: string): Observable<any> {
    return this.http.put(`${this.adminApiUrl}/bookings/verify/orderNo/${orderNo}`, {});
  }
}
