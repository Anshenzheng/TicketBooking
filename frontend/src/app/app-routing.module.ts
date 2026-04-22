import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LoginComponent } from './components/login/login.component';
import { RegisterComponent } from './components/register/register.component';
import { HomeComponent } from './components/home/home.component';
import { TicketListComponent } from './components/ticket-list/ticket-list.component';
import { TicketBookingComponent } from './components/ticket-booking/ticket-booking.component';
import { MyOrdersComponent } from './components/my-orders/my-orders.component';
import { AdminDashboardComponent } from './components/admin-dashboard/admin-dashboard.component';
import { OrderManagementComponent } from './components/order-management/order-management.component';
import { TicketManagementComponent } from './components/ticket-management/ticket-management.component';
import { AuthGuard } from './guards/auth.guard';
import { AdminGuard } from './guards/admin.guard';

const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'tickets', component: TicketListComponent },
  { path: 'booking/:ticketId', component: TicketBookingComponent, canActivate: [AuthGuard] },
  { path: 'my-orders', component: MyOrdersComponent, canActivate: [AuthGuard] },
  { 
    path: 'admin', 
    component: AdminDashboardComponent, 
    canActivate: [AuthGuard, AdminGuard],
    children: [
      { path: 'orders', component: OrderManagementComponent },
      { path: 'tickets', component: TicketManagementComponent },
      { path: '', redirectTo: 'orders', pathMatch: 'full' }
    ]
  },
  { path: '**', redirectTo: '' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
