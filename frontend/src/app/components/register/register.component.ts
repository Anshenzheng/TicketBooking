import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../../services/auth.service';

export const idCardValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const value = control.value;
  if (!value) {
    return null;
  }
  const pattern = /^\d{17}[\dXx]$/;
  return pattern.test(value) ? null : { invalidIdCard: true };
};

export const phoneValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const value = control.value;
  if (!value) {
    return null;
  }
  const pattern = /^1[3-9]\d{9}$/;
  return pattern.test(value) ? null : { invalidPhone: true };
};

@Component({
  selector: 'app-register',
  template: `
    <div class="register-page" style="min-height: 80vh; display: flex; align-items: center; justify-content: center; padding: 40px 20px;">
      <div class="card" style="max-width: 500px; width: 100%;">
        <div style="text-align: center; margin-bottom: 32px;">
          <div style="font-size: 48px; margin-bottom: 16px;">🏔️</div>
          <h2 style="color: var(--primary-color); font-size: 24px; font-weight: 600; margin-bottom: 8px;">
            用户注册
          </h2>
          <p style="color: var(--text-secondary); font-size: 14px;">创建账户，开启青城山之旅</p>
        </div>

        <form [formGroup]="registerForm" (ngSubmit)="onSubmit()">
          <div class="form-group">
            <label class="form-label">用户名 <span style="color: var(--danger-color);">*</span></label>
            <input 
              type="text" 
              formControlName="username" 
              class="form-input"
              placeholder="请输入用户名（3-20个字符）"
            >
            <div *ngIf="submitted && f['username'].errors" style="color: var(--danger-color); font-size: 12px; margin-top: 4px;">
              <span *ngIf="f['username'].errors['required']">请输入用户名</span>
              <span *ngIf="f['username'].errors['minlength']">用户名至少3个字符</span>
              <span *ngIf="f['username'].errors['maxlength']">用户名最多20个字符</span>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">密码 <span style="color: var(--danger-color);">*</span></label>
            <input 
              type="password" 
              formControlName="password" 
              class="form-input"
              placeholder="请输入密码（6-20个字符）"
            >
            <div *ngIf="submitted && f['password'].errors" style="color: var(--danger-color); font-size: 12px; margin-top: 4px;">
              <span *ngIf="f['password'].errors['required']">请输入密码</span>
              <span *ngIf="f['password'].errors['minlength']">密码至少6个字符</span>
              <span *ngIf="f['password'].errors['maxlength']">密码最多20个字符</span>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">确认密码 <span style="color: var(--danger-color);">*</span></label>
            <input 
              type="password" 
              formControlName="confirmPassword" 
              class="form-input"
              placeholder="请再次输入密码"
            >
            <div *ngIf="submitted && f['confirmPassword'].errors" style="color: var(--danger-color); font-size: 12px; margin-top: 4px;">
              <span *ngIf="f['confirmPassword'].errors['required']">请确认密码</span>
              <span *ngIf="f['confirmPassword'].errors['passwordMismatch']">两次输入的密码不一致</span>
            </div>
          </div>

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
            <div class="form-group">
              <label class="form-label">真实姓名 <span style="color: var(--danger-color);">*</span></label>
              <input 
                type="text" 
                formControlName="realName" 
                class="form-input"
                placeholder="请输入真实姓名"
              >
              <div *ngIf="submitted && f['realName'].errors" style="color: var(--danger-color); font-size: 12px; margin-top: 4px;">
                请输入真实姓名
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">手机号码 <span style="color: var(--danger-color);">*</span></label>
              <input 
                type="tel" 
                formControlName="phone" 
                class="form-input"
                placeholder="请输入手机号"
              >
              <div *ngIf="submitted && f['phone'].errors" style="color: var(--danger-color); font-size: 12px; margin-top: 4px;">
                <span *ngIf="f['phone'].errors['required']">请输入手机号</span>
                <span *ngIf="f['phone'].errors['invalidPhone']">请输入正确的手机号</span>
              </div>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">身份证号 <span style="color: var(--danger-color);">*</span></label>
            <input 
              type="text" 
              formControlName="idCard" 
              class="form-input"
              placeholder="请输入身份证号"
            >
            <div *ngIf="submitted && f['idCard'].errors" style="color: var(--danger-color); font-size: 12px; margin-top: 4px;">
              <span *ngIf="f['idCard'].errors['required']">请输入身份证号</span>
              <span *ngIf="f['idCard'].errors['invalidIdCard']">请输入正确的身份证号</span>
            </div>
          </div>

          <div *ngIf="errorMessage" class="alert alert-error" style="margin-bottom: 20px;">
            {{ errorMessage }}
          </div>

          <div *ngIf="successMessage" class="alert alert-success" style="margin-bottom: 20px;">
            {{ successMessage }}
          </div>

          <button 
            type="submit" 
            class="btn btn-primary" 
            style="width: 100%; padding: 14px; font-size: 16px;"
            [disabled]="loading"
          >
            <span *ngIf="loading" class="loading" style="margin-right: 8px;"></span>
            {{ loading ? '注册中...' : '注 册' }}
          </button>
        </form>

        <div style="text-align: center; margin-top: 24px; padding-top: 24px; border-top: 1px solid var(--border-color);">
          <p style="color: var(--text-secondary); font-size: 14px; margin-bottom: 12px;">
            已有账户？
            <a routerLink="/login" style="color: var(--primary-color); text-decoration: none; font-weight: 500;">
              立即登录
            </a>
          </p>
          <p style="color: var(--text-secondary); font-size: 12px;">
            <a routerLink="/" style="color: var(--text-secondary); text-decoration: none;">
              ← 返回首页
            </a>
          </p>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class RegisterComponent {
  registerForm: FormGroup;
  loading = false;
  submitted = false;
  errorMessage = '';
  successMessage = '';

  constructor(
    private formBuilder: FormBuilder,
    private router: Router,
    private authService: AuthService
  ) {
    this.registerForm = this.formBuilder.group({
      username: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(20)]],
      password: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(20)]],
      confirmPassword: ['', Validators.required],
      realName: ['', Validators.required],
      phone: ['', [Validators.required, phoneValidator]],
      idCard: ['', [Validators.required, idCardValidator]]
    }, {
      validators: this.passwordMatchValidator
    });
  }

  get f() { return this.registerForm.controls; }

  passwordMatchValidator(group: FormGroup): ValidationErrors | null {
    const password = group.get('password')?.value;
    const confirmPassword = group.get('confirmPassword')?.value;
    if (password !== confirmPassword) {
      group.get('confirmPassword')?.setErrors({ passwordMismatch: true });
      return { passwordMismatch: true };
    }
    return null;
  }

  onSubmit(): void {
    this.submitted = true;
    this.errorMessage = '';
    this.successMessage = '';

    if (this.registerForm.invalid) {
      return;
    }

    this.loading = true;
    this.authService.register({
      username: this.f['username'].value,
      password: this.f['password'].value,
      realName: this.f['realName'].value,
      phone: this.f['phone'].value,
      idCard: this.f['idCard'].value
    }).subscribe({
      next: () => {
        this.successMessage = '注册成功！即将跳转到登录页面...';
        this.loading = false;
        setTimeout(() => {
          this.router.navigate(['/login']);
        }, 2000);
      },
      error: (error: HttpErrorResponse) => {
        this.errorMessage = (error.error as any)?.message || '注册失败，请稍后重试';
        this.loading = false;
      }
    });
  }
}
