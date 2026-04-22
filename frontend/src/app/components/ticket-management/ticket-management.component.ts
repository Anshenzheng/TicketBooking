import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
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
          <button (click)="showAddForm = !showAddForm; editingTicket = null; resetForm()" class="btn btn-primary" style="padding: 8px 20px; font-size: 13px;">
            {{ showAddForm ? '取消' : '+ 添加门票' }}
          </button>
        </div>

        <!-- 添加/编辑门票表单 -->
        <div *ngIf="showAddForm || editingTicket" class="card" style="background: var(--bg-color); margin-bottom: 16px;">
          <h4 style="margin-bottom: 16px;">{{ editingTicket ? '编辑门票' : '添加新门票' }}</h4>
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
                  <option [ngValue]="true">上架</option>
                  <option [ngValue]="false">下架</option>
                </select>
              </div>
            </div>
            <div style="display: flex; gap: 12px;">
              <button type="submit" class="btn btn-primary" [disabled]="submitting">
                {{ submitting ? '提交中...' : (editingTicket ? '确认修改' : '确认添加') }}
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

        <div *ngIf="!loading && tickets.length > 0" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(350px, 1fr)); gap: 16px;">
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
              <div style="display: flex; gap: 8px;">
                <button 
                  (click)="editTicket(ticket)"
                  class="btn btn-secondary"
                  style="padding: 6px 14px; font-size: 12px;"
                >
                  编辑
                </button>
                <button 
                  (click)="toggleTimeSlots(ticket)"
                  class="btn btn-secondary"
                  style="padding: 6px 14px; font-size: 12px;"
                >
                  {{ expandedTicketId === ticket.id ? '收起' : '时间段' }}
                </button>
              </div>
            </div>

            <!-- 时间段管理 -->
            <div *ngIf="expandedTicketId === ticket.id" style="margin-top: 16px; padding-top: 16px; border-top: 1px solid var(--border-color);">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
                <h5 style="margin: 0; color: var(--text-primary);">时间段列表</h5>
                <div style="display: flex; gap: 8px;">
                  <button 
                    (click)="showAddTimeSlotForm(ticket.id)"
                    class="btn btn-primary"
                    style="padding: 6px 14px; font-size: 12px;"
                  >
                    + 添加时间段
                  </button>
                  <button 
                    (click)="generateTimeSlots(ticket.id)"
                    class="btn btn-secondary"
                    style="padding: 6px 14px; font-size: 12px;"
                    [disabled]="generatingSlots"
                  >
                    {{ generatingSlots ? '生成中...' : '自动生成7天' }}
                  </button>
                </div>
              </div>

              <!-- 添加时间段表单 -->
              <div *ngIf="addingTimeSlotForTicket === ticket.id" class="card" style="background: var(--bg-color); margin-bottom: 12px;">
                <form [formGroup]="timeSlotForm" (ngSubmit)="submitTimeSlot(ticket.id)">
                  <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 12px;">
                    <div class="form-group" style="margin-bottom: 0;">
                      <label class="form-label" style="font-size: 12px;">日期</label>
                      <input type="date" formControlName="date" class="form-input" style="padding: 8px 12px;">
                    </div>
                    <div class="form-group" style="margin-bottom: 0;">
                      <label class="form-label" style="font-size: 12px;">开始时间</label>
                      <input type="time" formControlName="startTime" class="form-input" style="padding: 8px 12px;">
                    </div>
                    <div class="form-group" style="margin-bottom: 0;">
                      <label class="form-label" style="font-size: 12px;">结束时间</label>
                      <input type="time" formControlName="endTime" class="form-input" style="padding: 8px 12px;">
                    </div>
                    <div class="form-group" style="margin-bottom: 0;">
                      <label class="form-label" style="font-size: 12px;">库存</label>
                      <input type="number" formControlName="totalStock" class="form-input" style="padding: 8px 12px;" min="1">
                    </div>
                  </div>
                  <div style="display: flex; gap: 8px;">
                    <button type="submit" class="btn btn-primary" style="padding: 6px 14px; font-size: 12px;" [disabled]="submittingTimeSlot">
                      {{ submittingTimeSlot ? '添加中...' : '确认添加' }}
                    </button>
                    <button type="button" (click)="cancelAddTimeSlot()" class="btn btn-secondary" style="padding: 6px 14px; font-size: 12px;">
                      取消
                    </button>
                  </div>
                </form>
              </div>

              <div *ngIf="loadingSlots" style="text-align: center; padding: 20px;">
                <div class="loading" style="width: 24px; height: 24px;"></div>
              </div>

              <div *ngIf="!loadingSlots && timeSlots.length === 0" style="text-align: center; padding: 20px; color: var(--text-secondary); font-size: 13px;">
                暂无时间段数据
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
  editingTicket: Ticket | null = null;

  addingTimeSlotForTicket: number | null = null;
  submittingTimeSlot = false;

  ticketForm: FormGroup;
  timeSlotForm: FormGroup;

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

    this.timeSlotForm = this.fb.group({
      date: ['', Validators.required],
      startTime: ['', Validators.required],
      endTime: ['', Validators.required],
      totalStock: [100, [Validators.required, Validators.min(1)]]
    });
  }

  ngOnInit(): void {
    this.loadTickets();
  }

  loadTickets(): void {
    this.loading = true;
    this.ticketService.getAllTicketsAdmin().subscribe({
      next: (tickets) => {
        this.tickets = tickets;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  editTicket(ticket: Ticket): void {
    this.editingTicket = ticket;
    this.showAddForm = true;
    this.ticketForm.patchValue({
      name: ticket.name,
      description: ticket.description || '',
      price: ticket.price,
      defaultStock: ticket.defaultStock,
      active: ticket.active
    });
  }

  submitTicket(): void {
    if (this.ticketForm.invalid) return;

    this.submitting = true;
    const ticketData = this.ticketForm.value;

    if (this.editingTicket) {
      this.ticketService.updateTicket(this.editingTicket.id, ticketData).subscribe({
        next: () => {
          alert('修改成功！');
          this.resetForm();
          this.loadTickets();
        },
        error: (error: HttpErrorResponse) => {
          alert((error.error as any)?.message || '修改失败');
          this.submitting = false;
        }
      });
    } else {
      this.ticketService.createTicket(ticketData).subscribe({
        next: () => {
          alert('添加成功！');
          this.resetForm();
          this.loadTickets();
        },
        error: (error: HttpErrorResponse) => {
          alert((error.error as any)?.message || '添加失败');
          this.submitting = false;
        }
      });
    }
  }

  resetForm(): void {
    this.showAddForm = false;
    this.editingTicket = null;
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
      this.addingTimeSlotForTicket = null;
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
      error: (error: HttpErrorResponse) => {
        alert((error.error as any)?.message || '生成失败');
        this.generatingSlots = false;
      }
    });
  }

  showAddTimeSlotForm(ticketId: number): void {
    this.addingTimeSlotForTicket = ticketId;
    const today = new Date().toISOString().split('T')[0];
    this.timeSlotForm.reset({
      date: today,
      startTime: '08:00',
      endTime: '10:00',
      totalStock: 100
    });
  }

  cancelAddTimeSlot(): void {
    this.addingTimeSlotForTicket = null;
  }

  submitTimeSlot(ticketId: number): void {
    if (this.timeSlotForm.invalid) return;

    this.submittingTimeSlot = true;
    const formValue = this.timeSlotForm.value;
    const timeSlotData = {
      ticket: { id: ticketId },
      date: formValue.date,
      startTime: formValue.startTime,
      endTime: formValue.endTime,
      totalStock: formValue.totalStock,
      remainingStock: formValue.totalStock,
      bookedCount: 0
    };

    this.ticketService.createTimeSlot(ticketId, timeSlotData).subscribe({
      next: () => {
        alert('时间段添加成功！');
        this.submittingTimeSlot = false;
        this.addingTimeSlotForTicket = null;
        this.loadTimeSlots(ticketId);
      },
      error: (error: HttpErrorResponse) => {
        alert((error.error as any)?.message || '添加失败');
        this.submittingTimeSlot = false;
      }
    });
  }
}
