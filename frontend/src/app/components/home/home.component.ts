import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { TicketService, Ticket } from '../../services/ticket.service';

@Component({
  selector: 'app-home',
  template: `
    <div class="home-page">
      <!-- 英雄区域 -->
      <div class="hero-section" style="
        background: linear-gradient(135deg, #FAF8F5 0%, #FFF5E6 50%, #FAF8F5 100%);
        padding: 80px 0;
        position: relative;
        overflow: hidden;
      ">
        <div class="container">
          <div class="hero-content" style="text-align: center; max-width: 800px; margin: 0 auto;">
            <div class="hero-icon" style="font-size: 64px; margin-bottom: 24px;">🏔️</div>
            <h1 style="
              font-size: 42px;
              font-weight: 700;
              color: var(--primary-color);
              margin-bottom: 16px;
              letter-spacing: 2px;
            ">
              青城山风景区
            </h1>
            <p style="
              font-size: 18px;
              color: var(--text-secondary);
              margin-bottom: 12px;
              line-height: 1.8;
            ">
              世界文化遗产 · 中国四大道教名山之首
            </p>
            <p style="
              font-size: 14px;
              color: var(--text-secondary);
              margin-bottom: 32px;
            ">
              "青城天下幽" — 感受千年道教文化，领略自然山水之美
            </p>
            <button (click)="goToTickets()" class="btn btn-primary" style="
              padding: 16px 48px;
              font-size: 16px;
              border-radius: 50px;
            ">
              立即预约门票 →
            </button>
          </div>
        </div>
      </div>

      <!-- 特色区域 -->
      <div class="features-section" style="padding: 60px 0; background: white;">
        <div class="container">
          <h2 style="
            text-align: center;
            font-size: 28px;
            font-weight: 600;
            color: var(--primary-color);
            margin-bottom: 40px;
          ">
            为什么选择在线预约
          </h2>
          <div class="features-grid" style="
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 24px;
          ">
            <div class="feature-card card" style="text-align: center;">
              <div style="font-size: 40px; margin-bottom: 16px;">🎫</div>
              <h3 style="color: var(--primary-color); margin-bottom: 12px;">便捷购票</h3>
              <p style="color: var(--text-secondary); font-size: 14px; line-height: 1.6;">
                在线预约，无需排队，随时查看门票信息和可用时间段
              </p>
            </div>
            <div class="feature-card card" style="text-align: center;">
              <div style="font-size: 40px; margin-bottom: 16px;">🕐</div>
              <h3 style="color: var(--primary-color); margin-bottom: 12px;">分时预约</h3>
              <p style="color: var(--text-secondary); font-size: 14px; line-height: 1.6;">
                选择合适的时间段入园，避免人流高峰，提升游览体验
              </p>
            </div>
            <div class="feature-card card" style="text-align: center;">
              <div style="font-size: 40px; margin-bottom: 16px;">📋</div>
              <h3 style="color: var(--primary-color); margin-bottom: 12px;">订单管理</h3>
              <p style="color: var(--text-secondary); font-size: 14px; line-height: 1.6;">
                随时查看订单状态，支持退款取消，出游更有保障
              </p>
            </div>
            <div class="feature-card card" style="text-align: center;">
              <div style="font-size: 40px; margin-bottom: 16px;">✅</div>
              <h3 style="color: var(--primary-color); margin-bottom: 12px;">安全可靠</h3>
              <p style="color: var(--text-secondary); font-size: 14px; line-height: 1.6;">
                官方认证平台，信息加密存储，保障您的个人信息安全
              </p>
            </div>
          </div>
        </div>
      </div>

      <!-- 热门门票预览 -->
      <div class="tickets-preview" style="padding: 60px 0;">
        <div class="container">
          <h2 style="
            text-align: center;
            font-size: 28px;
            font-weight: 600;
            color: var(--primary-color);
            margin-bottom: 40px;
          ">
            热门门票
          </h2>
          
          <div *ngIf="loading" style="text-align: center; padding: 40px;">
            <div class="loading"></div>
            <p style="margin-top: 16px; color: var(--text-secondary);">加载中...</p>
          </div>
          
          <div *ngIf="!loading && tickets.length > 0" class="tickets-grid" style="
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 24px;
          ">
            <div *ngFor="let ticket of tickets" class="ticket-card card" style="
              cursor: pointer;
              transition: var(--transition);
            " (click)="goToBooking(ticket.id)">
              <div style="
                height: 120px;
                background: linear-gradient(135deg, #8B4513 0%, #CD853F 100%);
                margin: -24px -24px 20px -24px;
                border-radius: 12px 12px 0 0;
                display: flex;
                align-items: center;
                justify-content: center;
                color: white;
                font-size: 48px;
              ">
                🏔️
              </div>
              <h3 style="
                font-size: 18px;
                font-weight: 600;
                color: var(--primary-color);
                margin-bottom: 8px;
              ">{{ ticket.name }}</h3>
              <p style="
                color: var(--text-secondary);
                font-size: 13px;
                margin-bottom: 16px;
                line-height: 1.6;
                height: 40px;
                overflow: hidden;
              ">{{ ticket.description }}</p>
              <div style="display: flex; align-items: center; justify-content: space-between;">
                <div>
                  <span style="
                    font-size: 24px;
                    font-weight: 700;
                    color: var(--primary-color);
                  ">¥{{ ticket.price }}</span>
                  <span style="color: var(--text-secondary); font-size: 12px;">/人</span>
                </div>
                <button class="btn btn-primary" style="padding: 8px 20px; font-size: 13px;">
                  立即预约
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 页脚 -->
      <footer style="
        background: var(--primary-color);
        color: white;
        padding: 40px 0 20px;
        margin-top: 40px;
      ">
        <div class="container">
          <div style="
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 32px;
            margin-bottom: 32px;
          ">
            <div>
              <h4 style="margin-bottom: 16px; font-size: 16px;">青城山风景区</h4>
              <p style="opacity: 0.8; font-size: 13px; line-height: 1.6;">
                世界文化遗产<br>
                中国四大道教名山之首<br>
                国家AAAAA级旅游景区
              </p>
            </div>
            <div>
              <h4 style="margin-bottom: 16px; font-size: 16px;">联系方式</h4>
              <p style="opacity: 0.8; font-size: 13px; line-height: 1.8;">
                景区电话：400-123-4567<br>
                投诉电话：028-12345678<br>
                工作时间：8:00 - 18:00
              </p>
            </div>
            <div>
              <h4 style="margin-bottom: 16px; font-size: 16px;">景区地址</h4>
              <p style="opacity: 0.8; font-size: 13px; line-height: 1.6;">
                四川省成都市都江堰市<br>
                青城山风景区
              </p>
            </div>
          </div>
          <div style="
            border-top: 1px solid rgba(255,255,255,0.2);
            padding-top: 20px;
            text-align: center;
            font-size: 12px;
            opacity: 0.7;
          ">
            © 2024 青城山风景区门票预约管理系统 | 版权所有
          </div>
        </div>
      </footer>
    </div>
  `,
  styles: []
})
export class HomeComponent implements OnInit {
  tickets: Ticket[] = [];
  loading = true;

  constructor(
    private ticketService: TicketService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadTickets();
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

  goToTickets(): void {
    this.router.navigate(['/tickets']);
  }

  goToBooking(ticketId: number): void {
    this.router.navigate(['/booking', ticketId]);
  }
}
