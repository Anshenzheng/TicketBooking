import { Component, OnInit } from '@angular/core';
import { AuthService, User } from '../../services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-navbar',
  template: `
    <nav class="navbar">
      <div class="container">
        <div class="nav-wrapper" style="display: flex; align-items: center; justify-content: space-between; padding: 16px 0;">
          <a routerLink="/" class="navbar-brand">青城山风景区</a>
          
          <div class="nav-links" style="display: flex; align-items: center; gap: 8px;">
            <a routerLink="/" routerLinkActive="active" class="nav-link">首页</a>
            <a routerLink="/tickets" routerLinkActive="active" class="nav-link">门票预约</a>
            
            <ng-container *ngIf="isAuthenticated">
              <a routerLink="/my-orders" routerLinkActive="active" class="nav-link">我的订单</a>
              <ng-container *ngIf="isAdmin">
                <a routerLink="/admin" routerLinkActive="active" class="nav-link">管理后台</a>
              </ng-container>
              <span class="user-info" style="margin-left: 16px; color: var(--text-secondary); font-size: 14px;">
                欢迎，{{ currentUser?.realName }}
              </span>
              <button (click)="logout()" class="btn btn-secondary" style="margin-left: 12px; padding: 8px 16px; font-size: 13px;">
                退出登录
              </button>
            </ng-container>
            
            <ng-container *ngIf="!isAuthenticated">
              <a routerLink="/login" routerLinkActive="active" class="nav-link">登录</a>
              <a routerLink="/register" routerLinkActive="active" class="btn btn-primary" style="padding: 8px 20px; font-size: 13px;">
                注册
              </a>
            </ng-container>
          </div>
        </div>
      </div>
    </nav>
  `,
  styles: []
})
export class NavbarComponent implements OnInit {
  isAuthenticated = false;
  isAdmin = false;
  currentUser: User | null = null;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
      this.isAuthenticated = !!user;
      this.isAdmin = this.authService.isAdmin();
    });
  }

  logout(): void {
    this.authService.logout();
  }
}
