import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  template: `
    <div class="login-page" style="min-height: 80vh; display: flex; align-items: center; justify-content: center; padding: 40px 20px;">
      <div class="card" style="max-width: 450px; width: 100%;">
        <div style="text-align: center; margin-bottom: 32px;">
          <div style="font-size: 48px; margin-bottom: 16px;">🏔️</div>
          <h2 style="color: var(--primary-color); font-size: 24px; font-weight: 600; margin-bottom: 8px;">
            青城山风景区
          </h2>
          <p style="color: var(--text-secondary); font-size: 14px;">欢迎回来，请登录您的账户</p>
        </div>

        <form [formGroup]="loginForm" (ngSubmit)="onSubmit()">
          <div class="form-group">
            <label class="form-label">用户名</label>
            <input 
              type="text" 
              formControlName="username" 
              class="form-input"
              placeholder="请输入用户名"
            >
            <div *ngIf="submitted && f['username'].errors" style="color: var(--danger-color); font-size: 12px; margin-top: 4px;">
              请输入用户名
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">密码</label>
            <input 
              type="password" 
              formControlName="password" 
              class="form-input"
              placeholder="请输入密码"
            >
            <div *ngIf="submitted && f['password'].errors" style="color: var(--danger-color); font-size: 12px; margin-top: 4px;">
              请输入密码
            </div>
          </div>

          <div *ngIf="errorMessage" class="alert alert-error" style="margin-bottom: 20px;">
            {{ errorMessage }}
          </div>

          <button 
            type="submit" 
            class="btn btn-primary" 
            style="width: 100%; padding: 14px; font-size: 16px;"
            [disabled]="loading"
          >
            <span *ngIf="loading" class="loading" style="margin-right: 8px;"></span>
            {{ loading ? '登录中...' : '登 录' }}
          </button>
        </form>

        <div style="text-align: center; margin-top: 24px; padding-top: 24px; border-top: 1px solid var(--border-color);">
          <p style="color: var(--text-secondary); font-size: 14px; margin-bottom: 12px;">
            还没有账户？
            <a routerLink="/register" style="color: var(--primary-color); text-decoration: none; font-weight: 500;">
              立即注册
            </a>
          </p>
          <p style="color: var(--text-secondary); font-size: 12px;">
            <a routerLink="/" style="color: var(--text-secondary); text-decoration: none;">
              ← 返回首页
            </a>
          </p>
        </div>

        <div style="margin-top: 24px; padding: 16px; background: var(--bg-color); border-radius: 8px;">
          <p style="font-size: 12px; color: var(--text-secondary); margin-bottom: 8px;">
            <strong>测试账户：</strong>
          </p>
          <p style="font-size: 12px; color: var(--text-secondary); line-height: 1.6;">
            管理员：admin / admin123<br>
            普通用户：testuser / user123
          </p>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class LoginComponent {
  loginForm: FormGroup;
  loading = false;
  submitted = false;
  errorMessage = '';

  constructor(
    private formBuilder: FormBuilder,
    private router: Router,
    private authService: AuthService
  ) {
    this.loginForm = this.formBuilder.group({
      username: ['', Validators.required],
      password: ['', Validators.required]
    });
  }

  get f() { return this.loginForm.controls; }

  onSubmit(): void {
    this.submitted = true;
    this.errorMessage = '';

    if (this.loginForm.invalid) {
      return;
    }

    this.loading = true;
    this.authService.login(this.f['username'].value, this.f['password'].value)
      .subscribe({
        next: () => {
          const user = this.authService.getCurrentUser();
          if (user?.role === 'ROLE_ADMIN') {
            this.router.navigate(['/admin']);
          } else {
            this.router.navigate(['/tickets']);
          }
        },
        error: (error: HttpErrorResponse) => {
          this.errorMessage = (error.error as any)?.message || '登录失败，请检查用户名和密码';
          this.loading = false;
        }
      });
  }
}
