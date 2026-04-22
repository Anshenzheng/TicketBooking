import { Component } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-admin-dashboard',
  template: `
    <div class="container">
      <div class="page-header">
        <h1 class="page-title">管理后台</h1>
        <p class="page-subtitle">青城山风景区门票预约管理系统</p>
      </div>

      <!-- 侧边导航 -->
      <div style="display: grid; grid-template-columns: 240px 1fr; gap: 24px;">
        <div class="card" style="height: fit-content; padding: 16px;">
          <nav style="display: flex; flex-direction: column; gap: 4px;">
            <a 
              routerLink="/admin/orders" 
              routerLinkActive="active"
              style="
                padding: 12px 16px;
                border-radius: 8px;
                text-decoration: none;
                color: var(--text-secondary);
                transition: var(--transition);
                display: flex;
                align-items: center;
                gap: 10px;
              "
              [style.background]="isActive('/admin/orders') ? 'rgba(205, 133, 63, 0.1)' : 'transparent'"
              [style.color]="isActive('/admin/orders') ? 'var(--primary-color)' : 'var(--text-secondary)'"
              [style.font-weight]="isActive('/admin/orders') ? '600' : 'normal'"
            >
              <span>📋</span> 订单管理
            </a>
            <a 
              routerLink="/admin/tickets" 
              routerLinkActive="active"
              style="
                padding: 12px 16px;
                border-radius: 8px;
                text-decoration: none;
                color: var(--text-secondary);
                transition: var(--transition);
                display: flex;
                align-items: center;
                gap: 10px;
              "
              [style.background]="isActive('/admin/tickets') ? 'rgba(205, 133, 63, 0.1)' : 'transparent'"
              [style.color]="isActive('/admin/tickets') ? 'var(--primary-color)' : 'var(--text-secondary)'"
              [style.font-weight]="isActive('/admin/tickets') ? '600' : 'normal'"
            >
              <span>🎫</span> 门票管理
            </a>
            <a 
              routerLink="/"
              style="
                padding: 12px 16px;
                border-radius: 8px;
                text-decoration: none;
                color: var(--text-secondary);
                transition: var(--transition);
                display: flex;
                align-items: center;
                gap: 10px;
                margin-top: 8px;
              "
            >
              <span>🏠</span> 返回前台
            </a>
          </nav>
        </div>

        <!-- 主内容区 -->
        <div>
          <router-outlet></router-outlet>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class AdminDashboardComponent {
  constructor(private router: Router) {}

  isActive(path: string): boolean {
    return this.router.url === path || this.router.url.startsWith(path + '/');
  }
}
