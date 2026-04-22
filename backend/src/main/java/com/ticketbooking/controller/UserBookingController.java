package com.ticketbooking.controller;

import com.ticketbooking.dto.BookingRequest;
import com.ticketbooking.entity.BookingOrder;
import com.ticketbooking.entity.User;
import com.ticketbooking.service.AuthService;
import com.ticketbooking.service.BookingService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/user")
@CrossOrigin(origins = "http://localhost:4200")
public class UserBookingController {

    @Autowired
    private BookingService bookingService;

    @Autowired
    private AuthService authService;

    @PostMapping("/bookings")
    public ResponseEntity<?> createBooking(@Valid @RequestBody BookingRequest request) {
        User currentUser = authService.getCurrentUser();
        if (currentUser == null) {
            Map<String, Object> error = new HashMap<>();
            error.put("message", "请先登录");
            return ResponseEntity.status(401).body(error);
        }

        try {
            BookingOrder order = bookingService.createBooking(request, currentUser.getId());
            Map<String, Object> result = new HashMap<>();
            result.put("message", "预约成功");
            result.put("orderNo", order.getOrderNo());
            result.put("orderId", order.getId());
            return ResponseEntity.ok(result);
        } catch (RuntimeException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @GetMapping("/bookings")
    public ResponseEntity<List<Map<String, Object>>> getUserBookings() {
        User currentUser = authService.getCurrentUser();
        if (currentUser == null) {
            return ResponseEntity.status(401).build();
        }

        List<BookingOrder> orders = bookingService.getUserOrders(currentUser.getId());
        List<Map<String, Object>> result = orders.stream().map(this::convertToOrderMap).collect(Collectors.toList());
        return ResponseEntity.ok(result);
    }

    @GetMapping("/bookings/{id}")
    public ResponseEntity<Map<String, Object>> getBookingById(@PathVariable Long id) {
        try {
            BookingOrder order = bookingService.getOrderById(id);
            User currentUser = authService.getCurrentUser();
            
            if (currentUser == null) {
                return ResponseEntity.status(401).build();
            }
            
            if (!order.getUser().getId().equals(currentUser.getId()) && 
                currentUser.getRole() != User.Role.ROLE_ADMIN) {
                Map<String, Object> error = new HashMap<>();
                error.put("message", "无权查看该订单");
                return ResponseEntity.status(403).body(error);
            }

            return ResponseEntity.ok(convertToOrderMap(order));
        } catch (RuntimeException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @PutMapping("/bookings/{id}/cancel")
    public ResponseEntity<?> cancelBooking(@PathVariable Long id) {
        User currentUser = authService.getCurrentUser();
        if (currentUser == null) {
            Map<String, Object> error = new HashMap<>();
            error.put("message", "请先登录");
            return ResponseEntity.status(401).body(error);
        }

        try {
            BookingOrder order = bookingService.cancelOrder(id, currentUser.getId());
            Map<String, Object> result = new HashMap<>();
            result.put("message", "取消成功");
            result.put("status", order.getStatus().name());
            return ResponseEntity.ok(result);
        } catch (RuntimeException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    private Map<String, Object> convertToOrderMap(BookingOrder order) {
        Map<String, Object> map = new HashMap<>();
        map.put("id", order.getId());
        map.put("orderNo", order.getOrderNo());
        map.put("ticketName", order.getTicket().getName());
        map.put("visitorName", order.getVisitorName());
        map.put("visitorIdCard", order.getVisitorIdCard());
        map.put("visitorPhone", order.getVisitorPhone());
        map.put("date", order.getTimeSlot().getDate());
        map.put("startTime", order.getTimeSlot().getStartTime());
        map.put("endTime", order.getTimeSlot().getEndTime());
        map.put("quantity", order.getQuantity());
        map.put("totalAmount", order.getTotalAmount());
        map.put("status", order.getStatus().name());
        map.put("verifiedAt", order.getVerifiedAt());
        map.put("verifiedBy", order.getVerifiedBy());
        map.put("createdAt", order.getCreatedAt());
        return map;
    }
}
