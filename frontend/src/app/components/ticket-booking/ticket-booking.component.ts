import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { TicketService, Ticket, TimeSlot } from '../../services/ticket.service';
import { OrderService, BookingRequest } from '../../services/order.service';
import { AuthService, User } from '../../services/auth.service';

@Component({
  selector: 'app-ticket-booking',
  template: `
    <div class="container">
      <div class="page-header">
        <h1 class="page-title">门票预约</h1>
        <p class="page-subtitle">请选择预约时间并填写游客信息</p>
      </div>

      <div *ngIf="loading" style="text-align: center; padding: 60px;">
        <div class="loading" style="width: 40px; height: 40px; border-width: 3px;"></div>
        <p style="margin-top: 16px; color: var(--text-secondary);">加载中...</p>
      </div>

      <div *ngIf="!loading && ticket" style="display: grid; grid-template-columns: 1fr 400px; gap: 32px;">
        <div>
          <!-- 门票信息卡片 -->
          <div class="card" style="margin-bottom: 24px;">
            <h3 style="color: var(--primary-color); margin-bottom: 16px; font-size: 18px;">
              🎫 门票信息
            </h3>
            <div style="display: flex; align-items: flex-start; gap: 20px;">
              <div style="
                width: 120px;
                height: 120px;
                background: linear-gradient(135deg, #8B4513 0%, #CD853F 100%);
                border-radius: 12px;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 48px;
                flex-shrink: 0;
              ">
                🏔️
              </div>
              <div style="flex: 1;">
                <h2 style="color: var(--primary-color); font-size: 22px; margin-bottom: 8px;">
                  {{ ticket.name }}
                </h2>
                <p style="color: var(--text-secondary); font-size: 14px; line-height: 1.7; margin-bottom: 12px;">
                  {{ ticket.description }}
                </p>
                <div style="display: flex; align-items: center; gap: 24px;">
                  <div>
                    <span style="font-size: 32px; font-weight: 700; color: var(--primary-color);">
                      ¥{{ ticket.price }}
                    </span>
                    <span style="color: var(--text-secondary); font-size: 14px;">/人</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 日期和时间段选择 -->
          <div class="card" style="margin-bottom: 24px;">
            <h3 style="color: var(--primary-color); margin-bottom: 16px; font-size: 18px;">
              📅 选择日期
            </h3>
            <div style="margin-bottom: 20px;">
              <label class="form-label">预约日期</label>
              <input 
                type="date" 
                [value]="selectedDate"
                (change)="onDateChange($any($event).target.value)"
                class="form-input"
                [min]="todayStr"
              >
            </div>

            <h3 style="color: var(--primary-color); margin-bottom: 16px; font-size: 18px;">
              ⏰ 选择时间段
            </h3>
            
            <div *ngIf="timeSlotsLoading" style="text-align: center; padding: 20px;">
              <div class="loading"></div>
            </div>

            <div *ngIf="!timeSlotsLoading && timeSlots.length === 0" class="alert alert-warning">
              该日期暂无可用时间段，请选择其他日期
            </div>

            <div *ngIf="!timeSlotsLoading && timeSlots.length > 0" class="time-slots-grid" style="
              display: grid;
              grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
              gap: 12px;
            ">
              <div 
                *ngFor="let slot of timeSlots"
                class="time-slot"
                [class.selected]="selectedTimeSlot?.id === slot.id"
                [class.unavailable]="!slot.available"
                (click)="selectTimeSlot(slot)"
                style="
                  padding: 16px;
                  text-align: center;
                "
              >
                <div style="font-weight: 600; color: var(--text-primary); margin-bottom: 4px;">
                  {{ slot.startTime }} - {{ slot.endTime }}
                </div>
                <div style="font-size: 12px;">
                  <span *ngIf="slot.available" style="color: var(--success-color);">
                    余票: {{ slot.remainingStock }}
                  </span>
                  <span *ngIf="!slot.available" style="color: var(--danger-color);">
                    已售罄
                  </span>
                </div>
              </div>
            </div>
          </div>

          <!-- 游客信息 -->
          <div class="card">
            <h3 style="color: var(--primary-color); margin-bottom: 16px; font-size: 18px;">
              👤 游客信息
            </h3>
            <form [formGroup]="bookingForm">
              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 16px;">
                <div class="form-group" style="margin-bottom: 0;">
                  <label class="form-label">游客姓名 <span style="color: var(--danger-color);">*</span></label>
                  <input type="text" formControlName="visitorName" class="form-input" placeholder="请输入游客姓名">
                  <div *ngIf="submitted && f['visitorName'].errors" style="color: var(--danger-color); font-size: 12px; margin-top: 4px;">
                    请输入游客姓名
                  </div>
                </div>
                <div class="form-group" style="margin-bottom: 0;">
                  <label class="form-label">手机号码 <span style="color: var(--danger-color);">*</span></label>
                  <input type="tel" formControlName="visitorPhone" class="form-input" placeholder="请输入手机号">
                  <div *ngIf="submitted && f['visitorPhone'].errors" style="color: var(--danger-color); font-size: 12px; margin-top: 4px;">
                    <span *ngIf="f['visitorPhone'].errors['required']">请输入手机号</span>
                    <span *ngIf="f['visitorPhone'].errors['pattern']">请输入正确的手机号</span>
                  </div>
                </div>
              </div>

              <div class="form-group">
                <label class="form-label">身份证号 <span style="color: var(--danger-color);">*</span></label>
                <input type="text" formControlName="visitorIdCard" class="form-input" placeholder="请输入身份证号">
                <div *ngIf="submitted && f['visitorIdCard'].errors" style="color: var(--danger-color); font-size: 12px; margin-top: 4px;">
                  <span *ngIf="f['visitorIdCard'].errors['required']">请输入身份证号</span>
                  <span *ngIf="f['visitorIdCard'].errors['pattern']">请输入正确的身份证号</span>
                </div>
              </div>

              <div class="form-group">
                <label class="form-label">购买数量 <span style="color: var(--danger-color);">*</span></label>
                <div style="display: flex; align-items: center; gap: 16px;">
                  <button 
                    type="button" 
                    class="btn btn-secondary" 
                    style="padding: 8px 16px; border-radius: 50%; width: 40px; height: 40px;"
                    (click)="decreaseQuantity()"
                    [disabled]="quantity <= 1"
                  >
                    -
                  </button>
                  <span style="font-size: 24px; font-weight: 600; min-width: 40px; text-align: center;">
                    {{ quantity }}
                  </span>
                  <button 
                    type="button" 
                    class="btn btn-secondary" 
                    style="padding: 8px 16px; border-radius: 50%; width: 40px; height: 40px;"
                    (click)="increaseQuantity()"
                    [disabled]="!selectedTimeSlot || quantity >= selectedTimeSlot.remainingStock"
                  >
                    +
                  </button>
                  <span *ngIf="selectedTimeSlot" style="color: var(--text-secondary); font-size: 13px;">
                    (最多可购 {{ selectedTimeSlot.remainingStock }} 张)
                  </span>
                </div>
              </div>
            </form>
          </div>
        </div>

        <!-- 右侧订单摘要 -->
        <div>
          <div class="card" style="position: sticky; top: 100px;">
            <h3 style="color: var(--primary-color); margin-bottom: 20px; font-size: 18px; border-bottom: 2px solid var(--border-color); padding-bottom: 12px;">
              📋 订单摘要
            </h3>

            <div style="margin-bottom: 20px;">
              <div style="display: flex; justify-content: space-between; margin-bottom: 12px;">
                <span style="color: var(--text-secondary);">门票名称</span>
                <span style="font-weight: 500;">{{ ticket.name }}</span>
              </div>
              <div style="display: flex; justify-content: space-between; margin-bottom: 12px;">
                <span style="color: var(--text-secondary);">单价</span>
                <span>¥{{ ticket.price }}</span>
              </div>
              <div style="display: flex; justify-content: space-between; margin-bottom: 12px;">
                <span style="color: var(--text-secondary);">数量</span>
                <span>{{ quantity }} 张</span>
              </div>
              <div style="display: flex; justify-content: space-between; margin-bottom: 12px;">
                <span style="color: var(--text-secondary);">预约日期</span>
                <span>{{ selectedDate || '未选择' }}</span>
              </div>
              <div style="display: flex; justify-content: space-between; margin-bottom: 12px;">
                <span style="color: var(--text-secondary);">时间段</span>
                <span>
                  {{ selectedTimeSlot ? (selectedTimeSlot.startTime + ' - ' + selectedTimeSlot.endTime) : '未选择' }}
                </span>
              </div>
            </div>

            <div style="
              background: var(--bg-color);
              border-radius: 8px;
              padding: 16px;
              margin-bottom: 20px;
            ">
              <div style="display: flex; justify-content: space-between; align-items: center;">
                <span style="font-weight: 500;">应付金额</span>
                <span style="font-size: 28px; font-weight: 700; color: var(--primary-color);">
                  ¥{{ totalAmount }}
                </span>
              </div>
            </div>

            <div *ngIf="errorMessage" class="alert alert-error" style="margin-bottom: 16px;">
              {{ errorMessage }}
            </div>

            <div *ngIf="successMessage" class="alert alert-success" style="margin-bottom: 16px;">
              {{ successMessage }}
            </div>

            <button 
              (click)="submitBooking()" 
              class="btn btn-primary" 
              style="width: 100%; padding: 16px; font-size: 16px;"
              [disabled]="submitting || !canSubmit"
            >
              <span *ngIf="submitting" class="loading" style="margin-right: 8px;"></span>
              {{ submitting ? '提交中...' : '确认预约' }}
            </button>

            <p style="text-align: center; margin-top: 16px; color: var(--text-secondary); font-size: 12px;">
              点击确认预约即表示同意
              <a href="#" style="color: var(--primary-color);">用户服务协议</a>
            </p>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class TicketBookingComponent implements OnInit {
  ticket: Ticket | null = null;
  timeSlots: TimeSlot[] = [];
  selectedTimeSlot: TimeSlot | null = null;
  selectedDate: string = '';
  todayStr: string = '';
  quantity = 1;
  loading = true;
  timeSlotsLoading = false;
  submitting = false;
  submitted = false;
  errorMessage = '';
  successMessage = '';

  bookingForm: FormGroup;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private ticketService: TicketService,
    private orderService: OrderService,
    private authService: AuthService,
    private fb: FormBuilder
  ) {
    this.bookingForm = this.fb.group({
      visitorName: ['', Validators.required],
      visitorPhone: ['', [Validators.required, Validators.pattern(/^1[3-9]\d{9}$/)]],
      visitorIdCard: ['', [Validators.required, Validators.pattern(/^\d{17}[\dXx]$/)]]
    });

    const today = new Date();
    this.todayStr = today.toISOString().split('T')[0];
    this.selectedDate = this.todayStr;

    const currentUser = this.authService.getCurrentUser();
    if (currentUser) {
      this.bookingForm.patchValue({
        visitorName: currentUser.realName
      });
    }
  }

  get f() { return this.bookingForm.controls; }
  get totalAmount(): number {
    return (this.ticket?.price || 0) * this.quantity;
  }
  get canSubmit(): boolean {
    return !!(
      this.selectedTimeSlot && 
      this.bookingForm.valid && 
      this.quantity > 0 &&
      this.quantity <= (this.selectedTimeSlot?.remainingStock || 0)
    );
  }

  ngOnInit(): void {
    const ticketId = this.route.snapshot.paramMap.get('ticketId');
    if (ticketId) {
      this.loadTicket(+ticketId);
    }
  }

  loadTicket(ticketId: number): void {
    this.ticketService.getTicketById(ticketId).subscribe({
      next: (ticket) => {
        this.ticket = ticket;
        this.loading = false;
        this.loadTimeSlots();
      },
      error: () => {
        this.loading = false;
        this.errorMessage = '门票不存在';
      }
    });
  }

  loadTimeSlots(): void {
    if (!this.ticket) return;
    
    this.timeSlotsLoading = true;
    this.ticketService.getTimeSlots(this.ticket.id, this.selectedDate).subscribe({
      next: (slots) => {
        this.timeSlots = slots;
        this.timeSlotsLoading = false;
        
        if (this.selectedTimeSlot) {
          const matched = slots.find(s => s.id === this.selectedTimeSlot?.id);
          this.selectedTimeSlot = matched || null;
        }
      },
      error: () => {
        this.timeSlotsLoading = false;
        this.timeSlots = [];
      }
    });
  }

  onDateChange(date: string): void {
    this.selectedDate = date;
    this.selectedTimeSlot = null;
    this.loadTimeSlots();
  }

  selectTimeSlot(slot: TimeSlot): void {
    if (!slot.available) return;
    this.selectedTimeSlot = slot;
    if (this.quantity > slot.remainingStock) {
      this.quantity = slot.remainingStock;
    }
  }

  increaseQuantity(): void {
    const max = this.selectedTimeSlot?.remainingStock || 1;
    if (this.quantity < max) {
      this.quantity++;
    }
  }

  decreaseQuantity(): void {
    if (this.quantity > 1) {
      this.quantity--;
    }
  }

  submitBooking(): void {
    this.submitted = true;
    this.errorMessage = '';
    this.successMessage = '';

    if (!this.canSubmit) {
      if (!this.selectedTimeSlot) {
        this.errorMessage = '请选择预约时间段';
      }
      return;
    }

    if (this.bookingForm.invalid) {
      return;
    }

    this.submitting = true;

    const request: BookingRequest = {
      ticketId: this.ticket!.id,
      timeSlotId: this.selectedTimeSlot!.id,
      visitorName: this.f['visitorName'].value,
      visitorPhone: this.f['visitorPhone'].value,
      visitorIdCard: this.f['visitorIdCard'].value,
      quantity: this.quantity
    };

    this.orderService.createBooking(request).subscribe({
      next: (response) => {
        this.successMessage = '预约成功！订单号：' + response.orderNo;
        this.submitting = false;
        setTimeout(() => {
          this.router.navigate(['/my-orders']);
        }, 2000);
      },
      error: (error: HttpErrorResponse) => {
        this.errorMessage = (error.error as any)?.message || '预约失败，请稍后重试';
        this.submitting = false;
      }
    });
  }
}
