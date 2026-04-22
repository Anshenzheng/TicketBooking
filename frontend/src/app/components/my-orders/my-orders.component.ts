import { Component, OnInit } from '@angular/core';
import { OrderService, Order } from '../../services/order.service';

@Component({
  selector: 'app-my-orders',
  template: `
    <div class="container">
      <div class="page-header">
        <h1 class="page-title">我的订单</h1>
        <p class="page-subtitle">查看和管理您的门票预约订单</p>
      </div>

      <div *ngIf="loading" style="text-align: center; padding: 60px;">
        <div class="loading" style="width: 40px; height: 40px; border-width: 3px;"></div>
        <p style="margin-top: 16px; color: var(--text-secondary);">加载中...</p>
      </div>

      <div *ngIf="!loading && orders.length === 0" style="text-align: center; padding: 80px 20px;">
        <div style="font-size: 80px; margin-bottom: 24px;">📋</div>
        <h3 style="color: var(--text-secondary); margin-bottom: 12px;">暂无订单</h3>
        <p style="color: var(--text-secondary); margin-bottom: 24px;">您还没有任何门票预约订单</p>
        <a routerLink="/tickets" class="btn btn-primary" style="display: inline-block;">
          立即预约门票
        </a>
      </div>

      <div *ngIf="!loading && orders.length > 0">
        <!-- 订单筛选 -->
        <div class="card" style="margin-bottom: 24px;">
          <div style="display: flex; align-items: center; gap: 16px;">
            <span style="color: var(--text-secondary);">订单状态：</span>
            <button 
              *ngFor="let status of statusOptions"
              class="btn"
              [class.btn-primary]="selectedStatus === status.value"
              [class.btn-secondary]="selectedStatus !== status.value"
              style="padding: 8px 16px; font-size: 13px;"
              (click)="filterByStatus(status.value)"
            >
              {{ status.label }}
            </button>
          </div>
        </div>

        <!-- 订单列表 -->
        <div *ngFor="let order of filteredOrders" class="card" style="margin-bottom: 20px;">
          <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 16px; padding-bottom: 16px; border-bottom: 1px solid var(--border-color);">
            <div>
              <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 8px;">
                <span style="font-weight: 600; color: var(--primary-color);">订单号：{{ order.orderNo }}</span>
                <span class="status-badge" [ngClass]="getStatusClass(order.status)">
                  {{ getStatusLabel(order.status) }}
                </span>
              </div>
              <p style="color: var(--text-secondary); font-size: 13px;">
                创建时间：{{ formatDate(order.createdAt) }}
              </p>
            </div>
          </div>

          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin-bottom: 16px;">
            <div>
              <p style="color: var(--text-secondary); font-size: 13px; margin-bottom: 4px;">门票名称</p>
              <p style="font-weight: 500;">{{ order.ticketName }}</p>
            </div>
            <div>
              <p style="color: var(--text-secondary); font-size: 13px; margin-bottom: 4px;">游客信息</p>
              <p style="font-weight: 500;">{{ order.visitorName }} ({{ order.visitorPhone }})</p>
            </div>
            <div>
              <p style="color: var(--text-secondary); font-size: 13px; margin-bottom: 4px;">预约时间</p>
              <p style="font-weight: 500;">{{ order.date }} {{ order.startTime }}-{{ order.endTime }}</p>
            </div>
            <div>
              <p style="color: var(--text-secondary); font-size: 13px; margin-bottom: 4px;">订单金额</p>
              <p style="font-weight: 600; color: var(--primary-color); font-size: 18px;">¥{{ order.totalAmount }}</p>
            </div>
          </div>

          <div style="display: flex; justify-content: flex-end; gap: 12px; padding-top: 16px; border-top: 1px solid var(--border-color);">
            <button 
              *ngIf="order.status === 'PAID'"
              (click)="cancelOrder(order)"
              class="btn btn-secondary"
              style="padding: 8px 20px; font-size: 13px;"
            >
              取消订单
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class MyOrdersComponent implements OnInit {
  orders: Order[] = [];
  filteredOrders: Order[] = [];
  loading = true;
  selectedStatus: string = '';

  statusOptions = [
    { label: '全部', value: '' },
    { label: '待支付', value: 'PENDING' },
    { label: '已支付', value: 'PAID' },
    { label: '已核验', value: 'VERIFIED' },
    { label: '已取消', value: 'CANCELLED' }
  ];

  constructor(private orderService: OrderService) {}

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders(): void {
    this.orderService.getMyOrders().subscribe({
      next: (orders) => {
        this.orders = orders;
        this.filteredOrders = [...orders];
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  filterByStatus(status: string): void {
    this.selectedStatus = status;
    if (!status) {
      this.filteredOrders = [...this.orders];
    } else {
      this.filteredOrders = this.orders.filter(o => o.status === status);
    }
  }

  getStatusClass(status: string): string {
    const classMap: Record<string, string> = {
      'PENDING': 'status-pending',
      'PAID': 'status-paid',
      'VERIFIED': 'status-verified',
      'CANCELLED': 'status-cancelled',
      'EXPIRED': 'status-cancelled'
    };
    return classMap[status] || 'status-pending';
  }

  getStatusLabel(status: string): string {
    const labelMap: Record<string, string> = {
      'PENDING': '待支付',
      'PAID': '已支付',
      'VERIFIED': '已核验',
      'CANCELLED': '已取消',
      'EXPIRED': '已过期'
    };
    return labelMap[status] || status;
  }

  formatDate(dateStr: string): string {
    const date = new Date(dateStr);
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  cancelOrder(order: Order): void {
    if (!confirm('确定要取消该订单吗？')) {
      return;
    }

    this.orderService.cancelOrder(order.id).subscribe({
      next: () => {
        order.status = 'CANCELLED';
        this.filterByStatus(this.selectedStatus);
      },
      error: (error) => {
        alert(error.error?.message || '取消失败');
      }
    });
  }
}
