import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { TicketService, Ticket, TimeSlot } from '../../services/ticket.service';

@Component({
  selector: 'app-ticket-management',
  template: `
    <div>
      <!-- 门票列表 -->
      <div class="card" style="margin-bottom: 24px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
          <h3 style="color: var(--primary-color); margin: 0; font-size: 18px;">
            🎫 门票列表
          </h3>
          <button (click)="showAddForm = !showAddForm" class="btn btn-primary" style="padding: 8px 20px; font-size: 13px;">
            {{ showAddForm ? '取消' : '+ 添加门票' }}
          </button>
        </div>

        <!-- 添加门票表单 -->
        <div *ngIf="showAddForm" class="card" style="background: var(--bg-color); margin-bottom: 16px;">
          <h4 style="margin-bottom: 16px;">添加新门票</h4>
          <form [formGroup]="ticketForm" (ngSubmit)="submitTicket()">
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 16px;">
              <div class="form-group" style="margin-bottom: 0;">
                <label class="form-label">门票名称</label>
                <input type="text" formControlName="name" class="form-input" placeholder="请输入门票名称">
              </div>
              <div class="form-group" style="margin-bottom: 0;">
                <label class="form-label">价格（元）</label>
                <input type="number" formControlName="price" class="form-input" placeholder="请输入价格" step="0.01" min="0">
              </div>
              <div class="form-group" style="margin-bottom: 0; grid-column: span 2;">
                <label class="form-label">描述</label>
                <textarea formControlName="description" class="form-input" rows="2" placeholder="请输入门票描述"></textarea>
              </div>
              <div class="form-group" style="margin-bottom: 0;">
                <label class="form-label">默认库存</label>
                <input type="number" formControlName="defaultStock" class="form-input" placeholder="请输入库存数量" min="0">
              </div>
              <div class="form-group" style="margin-bottom: 0;">
                <label class="form-label">状态</label>
                <select formControlName="active" class="form-input">
                  <option [value]="true">上架</option>
                  <option [value]="false">下架</option>
                </select>
              </div>
            </div>
            <div style="display: flex; gap: 12px;">
              <button type="submit" class="btn btn-primary" [disabled]="submitting">
                {{ submitting ? '提交中...' : '确认添加' }}
              </button>
              <button type="button" (click)="resetForm()" class="btn btn-secondary">取消</button>
            </div>
          </form>
        </div>

        <!-- 门票卡片列表 -->
        <div *ngIf="loading" style="text-align: center; padding: 40px;">
          <div class="loading"></div>
        </div>

        <div *ngIf="!loading && tickets.length === 0" style="text-align: center; padding: 40px; color: var(--text-secondary);">
          暂无门票数据
        </div>

        <div *ngIf="!loading && tickets.length > 0" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 16px;">
          <div *ngFor="let ticket of tickets" class="card" style="margin: 0;">
            <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 12px;">
              <div>
                <h4 style="color: var(--primary-color); margin: 0 0 4px 0;">{{ ticket.name }}</h4>
                <span 
                  class="status-badge"
                  [style.background]="ticket.active ? '#E8F5E9' : '#FFEBEE'"
                  [style.color]="ticket.active ? 'var(--success-color)' : 'var(--danger-color)'"
                >
                  {{ ticket.active ? '已上架' : '已下架' }}
                </span>
              </div>
              <div style="font-size: 24px; font-weight: 700; color: var(--primary-color);">
                ¥{{ ticket.price }}
              </div>
            </div>
            <p style="color: var(--text-secondary); font-size: 13px; margin-bottom: 12px; line-height: 1.6;">
              {{ ticket.description }}
            </p>
            <div style="display: flex; justify-content: space-between; align-items: center; padding-top: 12px; border-top: 1px solid var(--border-color);">
              <span style="color: var(--text-secondary); font-size: 13px;">
                默认库存：{{ ticket.defaultStock }}
              </span>
              <button 
                (click)="toggleTimeSlots(ticket)"
                class="btn btn-secondary"
                style="padding: 6px 14px; font-size: 12px;"
              >
                {{ expandedTicketId === ticket.id ? '收起时间段' : '时间段管理' }}
              </button>
            </div>

            <!-- 时间段管理 -->
            <div *ngIf="expandedTicketId === ticket.id" style="margin-top: 16px; padding-top: 16px; border-top: 1px solid var(--border-color);">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
                <h5 style="margin: 0; color: var(--text-primary);">时间段列表</h5>
                <button 
                  (click)="generateTimeSlots(ticket.id)"
                  class="btn btn-primary"
                  style="padding: 6px 14px; font-size: 12px;"
                  [disabled]="generatingSlots"
                >
                  {{ generatingSlots ? '生成中...' : '自动生成7天时间段' }}
                </button>
              </div>

              <div *ngIf="loadingSlots" style="text-align: center; padding: 20px;">
                <div class="loading" style="width: 24px; height: 24px;"></div>
              </div>

              <div *ngIf="!loadingSlots && timeSlots.length === 0" style="text-align: center; padding: 20px; color: var(--text-secondary); font-size: 13px;">
                暂无时间段数据，点击上方按钮自动生成
              </div>

              <div *ngIf="!loadingSlots && timeSlots.length > 0" style="max-height: 300px; overflow-y: auto;">
                <table class="table" style="font-size: 13px;">
                  <thead>
                    <tr>
                      <th style="padding: 8px 12px;">日期</th>
                      <th style="padding: 8px 12px;">时间段</th>
                      <th style="padding: 8px 12px;">总库存</th>
                      <th style="padding: 8px 12px;">剩余</th>
                      <th style="padding: 8px 12px;">已售</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr *ngFor="let slot of timeSlots">
                      <td style="padding: 8px 12px;">{{ slot.date }}</td>
                      <td style="padding: 8px 12px;">{{ slot.startTime }} - {{ slot.endTime }}</td>
                      <td style="padding: 8px 12px;">{{ slot.totalStock }}</td>
                      <td style="padding: 8px 12px;">
                        <span [style.color]="slot.remainingStock > 0 ? 'var(--success-color)' : 'var(--danger-color)'">
                          {{ slot.remainingStock }}
                        </span>
                      </td>
                      <td style="padding: 8px 12px;">{{ slot.bookedCount }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class TicketManagementComponent implements OnInit {
  tickets: Ticket[] = [];
  timeSlots: TimeSlot[] = [];
  loading = true;
  loadingSlots = false;
  showAddForm = false;
  submitting = false;
  generatingSlots = false;
  expandedTicketId: number | null = null;

  ticketForm: FormGroup;

  constructor(
    private ticketService: TicketService,
    private fb: FormBuilder
  ) {
    this.ticketForm = this.fb.group({
      name: ['', Validators.required],
      description: [''],
      price: [0, [Validators.required, Validators.min(0)]],
      defaultStock: [100, [Validators.required, Validators.min(0)]],
      active: [true]
    });
  }

  ngOnInit(): void {
    this.loadTickets();
  }

  loadTickets(): void {
    this.loading = true;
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

  submitTicket(): void {
    if (this.ticketForm.invalid) return;

    this.submitting = true;
    this.ticketService.createTicket(this.ticketForm.value).subscribe({
      next: () => {
        alert('添加成功！');
        this.resetForm();
        this.loadTickets();
      },
      error: (error) => {
        alert(error.error?.message || '添加失败');
        this.submitting = false;
      }
    });
  }

  resetForm(): void {
    this.showAddForm = false;
    this.submitting = false;
    this.ticketForm.reset({
      name: '',
      description: '',
      price: 0,
      defaultStock: 100,
      active: true
    });
  }

  toggleTimeSlots(ticket: Ticket): void {
    if (this.expandedTicketId === ticket.id) {
      this.expandedTicketId = null;
      this.timeSlots = [];
    } else {
      this.expandedTicketId = ticket.id;
      this.loadTimeSlots(ticket.id);
    }
  }

  loadTimeSlots(ticketId: number): void {
    this.loadingSlots = true;
    this.timeSlots = [];
    this.ticketService.getAllTimeSlots(ticketId).subscribe({
      next: (slots) => {
        this.timeSlots = slots;
        this.loadingSlots = false;
      },
      error: () => {
        this.loadingSlots = false;
      }
    });
  }

  generateTimeSlots(ticketId: number): void {
    if (!confirm('确认生成未来7天的时间段吗？这将创建每天4个时间段（8:00-10:00, 10:00-12:00, 13:00-15:00, 15:00-17:00）。')) {
      return;
    }

    this.generatingSlots = true;
    this.ticketService.generateTimeSlots(ticketId).subscribe({
      next: () => {
        alert('时间段生成成功！');
        this.generatingSlots = false;
        if (this.expandedTicketId === ticketId) {
          this.loadTimeSlots(ticketId);
        }
      },
      error: (error) => {
        alert(error.error?.message || '生成失败');
        this.generatingSlots = false;
      }
    });
  }
}
