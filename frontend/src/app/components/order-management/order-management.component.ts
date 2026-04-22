import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { OrderService, Order } from '../../services/order.service';

@Component({
  selector: 'app-order-management',
  template: `
    <div>
      <!-- 核验区 -->
      <div class="card" style="margin-bottom: 24px;">
        <h3 style="color: var(--primary-color); margin-bottom: 16px; font-size: 18px;">
          🔍 订单核验
        </h3>
        <form [formGroup]="verifyForm" (ngSubmit)="verifyByOrderNo()" style="display: flex; gap: 12px; align-items: flex-end;">
          <div style="flex: 1;">
            <label class="form-label">订单号</label>
            <input 
              type="text" 
              formControlName="orderNo" 
              class="form-input"
              placeholder="请输入或扫描订单号"
            >
          </div>
          <button 
            type="submit" 
            class="btn btn-primary"
            style="padding: 12px 28px;"
            [disabled]="verifying"
          >
            {{ verifying ? '核验中...' : '核验订单' }}
          </button>
        </form>

        <!-- 核验结果显示 -->
        <div *ngIf="verifyResult" class="card" style="margin-top: 16px; background: var(--bg-color); border: 2px solid var(--accent-color);">
          <h4 style="color: var(--primary-color); margin-bottom: 12px;">订单详情</h4>
          <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px;">
            <div>
              <span style="color: var(--text-secondary); font-size: 13px;">订单号：</span>
              <span style="font-weight: 500;">{{ verifyResult.orderNo }}</span>
            </div>
            <div>
              <span style="color: var(--text-secondary); font-size: 13px;">状态：</span>
              <span class="status-badge" [ngClass]="getStatusClass(verifyResult.status)">
                {{ getStatusLabel(verifyResult.status) }}
              </span>
            </div>
            <div>
              <span style="color: var(--text-secondary); font-size: 13px;">游客：</span>
              <span>{{ verifyResult.visitorName }}</span>
            </div>
            <div>
              <span style="color: var(--text-secondary); font-size: 13px;">手机号：</span>
              <span>{{ verifyResult.visitorPhone }}</span>
            </div>
            <div>
              <span style="color: var(--text-secondary); font-size: 13px;">门票：</span>
              <span>{{ verifyResult.ticketName }}</span>
            </div>
            <div>
              <span style="color: var(--text-secondary); font-size: 13px;">金额：</span>
              <span style="color: var(--primary-color); font-weight: 600;">¥{{ verifyResult.totalAmount }}</span>
            </div>
            <div>
              <span style="color: var(--text-secondary); font-size: 13px;">日期：</span>
              <span>{{ verifyResult.date }}</span>
            </div>
            <div>
              <span style="color: var(--text-secondary); font-size: 13px;">时间段：</span>
              <span>{{ verifyResult.startTime }} - {{ verifyResult.endTime }}</span>
            </div>
          </div>
          
          <div *ngIf="verifyResult.status === 'PAID'" style="margin-top: 16px; text-align: right;">
            <button 
              (click)="confirmVerify(verifyResult)"
              class="btn btn-success"
              style="padding: 10px 28px;"
            >
              ✅ 确认核验
            </button>
          </div>
          
          <div *ngIf="verifyResult.status === 'VERIFIED'" style="margin-top: 16px; padding: 12px; background: #E8F5E9; border-radius: 8px;">
            <p style="color: var(--success-color); margin: 0;">
              ✅ 该订单已于 {{ formatDate(verifyResult.verifiedAt!) }} 由 {{ verifyResult.verifiedBy }} 核验完成
            </p>
          </div>
        </div>
      </div>

      <!-- 订单筛选 -->
      <div class="card" style="margin-bottom: 24px;">
        <h3 style="color: var(--primary-color); margin-bottom: 16px; font-size: 18px;">
          📋 订单查询
        </h3>
        <div style="display: flex; align-items: center; gap: 16px; flex-wrap: wrap;">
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
      <div *ngIf="loading" style="text-align: center; padding: 40px;">
        <div class="loading"></div>
        <p style="margin-top: 16px; color: var(--text-secondary);">加载中...</p>
      </div>

      <div *ngIf="!loading" class="card" style="padding: 0; overflow: hidden;">
        <div style="overflow-x: auto;">
          <table class="table">
            <thead>
              <tr>
                <th>订单号</th>
                <th>游客</th>
                <th>门票</th>
                <th>预约时间</th>
                <th>金额</th>
                <th>状态</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let order of filteredOrders">
                <td style="font-family: monospace; font-size: 13px;">{{ order.orderNo }}</td>
                <td>
                  <div>{{ order.visitorName }}</div>
                  <div style="font-size: 12px; color: var(--text-secondary);">{{ order.visitorPhone }}</div>
                </td>
                <td>{{ order.ticketName }}</td>
                <td>
                  <div>{{ order.date }}</div>
                  <div style="font-size: 12px; color: var(--text-secondary);">{{ order.startTime }} - {{ order.endTime }}</div>
                </td>
                <td style="font-weight: 600; color: var(--primary-color);">¥{{ order.totalAmount }}</td>
                <td>
                  <span class="status-badge" [ngClass]="getStatusClass(order.status)">
                    {{ getStatusLabel(order.status) }}
                  </span>
                </td>
                <td>
                  <button 
                    *ngIf="order.status === 'PAID'"
                    (click)="verifyOrder(order)"
                    class="btn btn-primary"
                    style="padding: 6px 14px; font-size: 12px;"
                  >
                    核验
                  </button>
                  <span *ngIf="order.status !== 'PAID'" style="color: var(--text-secondary); font-size: 12px;">
                    -
                  </span>
                </td>
              </tr>
              <tr *ngIf="filteredOrders.length === 0">
                <td colspan="7" style="text-align: center; padding: 40px; color: var(--text-secondary);">
                  暂无订单数据
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class OrderManagementComponent implements OnInit {
  orders: Order[] = [];
  filteredOrders: Order[] = [];
  loading = true;
  selectedStatus: string = '';
  verifying = false;
  verifyResult: Order | null = null;

  verifyForm: FormGroup;

  statusOptions = [
    { label: '全部', value: '' },
    { label: '待核验', value: 'PAID' },
    { label: '已核验', value: 'VERIFIED' },
    { label: '已取消', value: 'CANCELLED' }
  ];

  constructor(
    private orderService: OrderService,
    private fb: FormBuilder
  ) {
    this.verifyForm = this.fb.group({
      orderNo: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders(): void {
    this.orderService.getAllOrders().subscribe({
      next: (orders) => {
        this.orders = orders;
        this.filterByStatus(this.selectedStatus);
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

  updateOrderStatus(orderId: number, newStatus: string, verifiedAt?: string, verifiedBy?: string): void {
    const order = this.orders.find(o => o.id === orderId);
    if (order) {
      order.status = newStatus;
      if (verifiedAt) {
        order.verifiedAt = verifiedAt;
      }
      if (verifiedBy) {
        order.verifiedBy = verifiedBy;
      }
    }
    this.filterByStatus(this.selectedStatus);
  }

  verifyByOrderNo(): void {
    if (this.verifyForm.invalid) return;

    const orderNo = this.verifyForm.get('orderNo')?.value.trim();
    if (!orderNo) return;

    this.verifying = true;
    this.verifyResult = null;

    this.orderService.getOrderByOrderNo(orderNo).subscribe({
      next: (order) => {
        this.verifyResult = order;
        this.verifying = false;
      },
      error: (error: HttpErrorResponse) => {
        alert((error.error as any)?.message || '未找到该订单');
        this.verifying = false;
      }
    });
  }

  confirmVerify(order: Order): void {
    if (!confirm('确认核验该订单吗？核验后将无法撤销。')) {
      return;
    }

    this.orderService.verifyOrder(order.id).subscribe({
      next: (response) => {
        alert('核验成功！');
        const now = new Date().toISOString();
        const verifiedBy = '管理员';
        
        if (this.verifyResult?.id === order.id) {
          this.verifyResult.status = 'VERIFIED';
          this.verifyResult.verifiedAt = now;
          this.verifyResult.verifiedBy = verifiedBy;
        }
        
        this.updateOrderStatus(order.id, 'VERIFIED', now, verifiedBy);
      },
      error: (error: HttpErrorResponse) => {
        alert((error.error as any)?.message || '核验失败');
      }
    });
  }

  verifyOrder(order: Order): void {
    if (!confirm('确认核验该订单吗？')) {
      return;
    }

    this.orderService.verifyOrder(order.id).subscribe({
      next: (response) => {
        alert('核验成功！');
        const now = new Date().toISOString();
        this.updateOrderStatus(order.id, 'VERIFIED', now, '管理员');
      },
      error: (error: HttpErrorResponse) => {
        alert((error.error as any)?.message || '核验失败');
      }
    });
  }

  getStatusClass(status: string): string {
    const classMap: Record<string, string> = {
      'PAID': 'status-paid',
      'VERIFIED': 'status-verified',
      'CANCELLED': 'status-cancelled'
    };
    return classMap[status] || 'status-paid';
  }

  getStatusLabel(status: string): string {
    const labelMap: Record<string, string> = {
      'PAID': '待核验',
      'VERIFIED': '已核验',
      'CANCELLED': '已取消'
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
}
