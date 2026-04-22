import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { TicketService, Ticket } from '../../services/ticket.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-ticket-list',
  template: `
    <div class="container">
      <div class="page-header">
        <h1 class="page-title">门票预约</h1>
        <p class="page-subtitle">选择您想要预约的门票类型</p>
      </div>

      <div *ngIf="loading" style="text-align: center; padding: 60px;">
        <div class="loading" style="width: 40px; height: 40px; border-width: 3px;"></div>
        <p style="margin-top: 16px; color: var(--text-secondary);">加载中...</p>
      </div>

      <div *ngIf="!loading && tickets.length === 0" style="text-align: center; padding: 60px;">
        <div style="font-size: 64px; margin-bottom: 16px;">🎫</div>
        <p style="color: var(--text-secondary); margin-bottom: 20px;">暂无门票信息</p>
      </div>

      <div *ngIf="!loading && tickets.length > 0" class="tickets-grid" style="
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
        gap: 24px;
        margin-bottom: 40px;
      ">
        <div *ngFor="let ticket of tickets" class="ticket-card card" style="
          display: flex;
          flex-direction: column;
        ">
          <div style="
            height: 160px;
            background: linear-gradient(135deg, #8B4513 0%, #CD853F 50%, #A66B3A 100%);
            margin: -24px -24px 20px -24px;
            border-radius: 12px 12px 0 0;
            display: flex;
            align-items: center;
            justify-content: center;
            position: relative;
            overflow: hidden;
          ">
            <div style="
              position: absolute;
              top: 0;
              left: 0;
              right: 0;
              bottom: 0;
              background: url('data:image/svg+xml,<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 100\"><circle cx=\"20\" cy=\"80\" r=\"15\" fill=\"rgba(255,255,255,0.1)\"/><circle cx=\"80\" cy=\"70\" r=\"20\" fill=\"rgba(255,255,255,0.08)\"/><circle cx=\"50\" cy=\"30\" r=\"10\" fill=\"rgba(255,255,255,0.12)\"/></svg>');
              opacity: 0.5;
            "></div>
            <div style="position: relative; z-index: 1; text-align: center;">
              <div style="font-size: 56px; margin-bottom: 8px;">🏔️</div>
              <div style="color: white; font-size: 14px; opacity: 0.9;">青城山风景区</div>
            </div>
          </div>

          <div style="flex: 1;">
            <h3 style="
              font-size: 20px;
              font-weight: 600;
              color: var(--primary-color);
              margin-bottom: 12px;
            ">{{ ticket.name }}</h3>
            
            <p style="
              color: var(--text-secondary);
              font-size: 14px;
              line-height: 1.7;
              margin-bottom: 20px;
              min-height: 68px;
            ">{{ ticket.description }}</p>

            <div style="
              display: flex;
              align-items: center;
              justify-content: space-between;
              padding-top: 16px;
              border-top: 1px solid var(--border-color);
            ">
              <div>
                <span style="
                  font-size: 28px;
                  font-weight: 700;
                  color: var(--primary-color);
                ">¥{{ ticket.price }}</span>
                <span style="color: var(--text-secondary); font-size: 14px; margin-left: 4px;">/人</span>
              </div>
              
              <button 
                (click)="goToBooking(ticket.id)" 
                class="btn btn-primary"
                style="padding: 10px 28px; font-size: 14px;"
              >
                立即预约
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class TicketListComponent implements OnInit {
  tickets: Ticket[] = [];
  loading = true;
  isAuthenticated = false;

  constructor(
    private ticketService: TicketService,
    private router: Router,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadTickets();
    this.authService.currentUser$.subscribe(user => {
      this.isAuthenticated = !!user;
    });
  }

  loadTickets(): void {
    this.ticketService.getAllTickets().subscribe({
      next: (tickets) => {
        this.tickets = tickets;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  goToBooking(ticketId: number): void {
    if (!this.isAuthenticated) {
      this.router.navigate(['/login'], { queryParams: { redirect: `/booking/${ticketId}` } });
      return;
    }
    this.router.navigate(['/booking', ticketId]);
  }
}
