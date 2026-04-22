package com.ticketbooking.controller;

import com.ticketbooking.entity.BookingOrder;
import com.ticketbooking.entity.TimeSlot;
import com.ticketbooking.entity.Ticket;
import com.ticketbooking.entity.User;
import com.ticketbooking.service.AuthService;
import com.ticketbooking.service.BookingService;
import com.ticketbooking.service.TicketService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "http://localhost:4200")
public class AdminController {

    @Autowired
    private BookingService bookingService;

    @Autowired
    private TicketService ticketService;

    @Autowired
    private AuthService authService;

    @GetMapping("/bookings")
    public ResponseEntity<List<Map<String, Object>>> getAllBookings() {
        List<BookingOrder> orders = bookingService.getAllOrders();
        List<Map<String, Object>> result = orders.stream().map(this::convertToOrderMap).collect(Collectors.toList());
        return ResponseEntity.ok(result);
    }

    @GetMapping("/bookings/orderNo/{orderNo}")
    public ResponseEntity<Map<String, Object>> getBookingByOrderNo(@PathVariable String orderNo) {
        try {
            BookingOrder order = bookingService.getOrderByOrderNo(orderNo);
            return ResponseEntity.ok(convertToOrderMap(order));
        } catch (RuntimeException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @PutMapping("/bookings/{id}/verify")
    public ResponseEntity<?> verifyBooking(@PathVariable Long id) {
        User currentUser = authService.getCurrentUser();
        if (currentUser == null) {
            Map<String, Object> error = new HashMap<>();
            error.put("message", "请先登录");
            return ResponseEntity.status(401).body(error);
        }

        try {
            BookingOrder order = bookingService.verifyOrder(id, currentUser.getId());
            Map<String, Object> result = new HashMap<>();
            result.put("message", "核验成功");
            result.put("status", order.getStatus().name());
            result.put("verifiedAt", order.getVerifiedAt());
            result.put("verifiedBy", order.getVerifiedBy());
            return ResponseEntity.ok(result);
        } catch (RuntimeException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @PutMapping("/bookings/verify/orderNo/{orderNo}")
    public ResponseEntity<?> verifyBookingByOrderNo(@PathVariable String orderNo) {
        User currentUser = authService.getCurrentUser();
        if (currentUser == null) {
            Map<String, Object> error = new HashMap<>();
            error.put("message", "请先登录");
            return ResponseEntity.status(401).body(error);
        }

        try {
            BookingOrder order = bookingService.getOrderByOrderNo(orderNo);
            order = bookingService.verifyOrder(order.getId(), currentUser.getId());
            Map<String, Object> result = new HashMap<>();
            result.put("message", "核验成功");
            result.put("orderNo", order.getOrderNo());
            result.put("status", order.getStatus().name());
            result.put("verifiedAt", order.getVerifiedAt());
            result.put("verifiedBy", order.getVerifiedBy());
            return ResponseEntity.ok(result);
        } catch (RuntimeException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @GetMapping("/tickets")
    public ResponseEntity<List<Map<String, Object>>> getAllTickets() {
        List<Ticket> tickets = ticketService.getAllTickets();
        List<Map<String, Object>> result = tickets.stream().map(ticket -> {
            Map<String, Object> map = new HashMap<>();
            map.put("id", ticket.getId());
            map.put("name", ticket.getName());
            map.put("description", ticket.getDescription());
            map.put("price", ticket.getPrice());
            map.put("defaultStock", ticket.getDefaultStock());
            map.put("active", ticket.getActive());
            return map;
        }).collect(Collectors.toList());
        return ResponseEntity.ok(result);
    }

    @GetMapping("/tickets/{id}")
    public ResponseEntity<Map<String, Object>> getTicketById(@PathVariable Long id) {
        try {
            Ticket ticket = ticketService.getTicketById(id);
            Map<String, Object> result = new HashMap<>();
            result.put("id", ticket.getId());
            result.put("name", ticket.getName());
            result.put("description", ticket.getDescription());
            result.put("price", ticket.getPrice());
            result.put("defaultStock", ticket.getDefaultStock());
            result.put("active", ticket.getActive());
            return ResponseEntity.ok(result);
        } catch (RuntimeException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @PostMapping("/tickets")
    public ResponseEntity<?> createTicket(@RequestBody Ticket ticket) {
        try {
            Ticket createdTicket = ticketService.createTicket(ticket);
            Map<String, Object> result = new HashMap<>();
            result.put("message", "创建成功");
            result.put("ticketId", createdTicket.getId());
            return ResponseEntity.ok(result);
        } catch (RuntimeException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @PutMapping("/tickets/{id}")
    public ResponseEntity<?> updateTicket(@PathVariable Long id, @RequestBody Ticket ticket) {
        try {
            Ticket updatedTicket = ticketService.updateTicket(id, ticket);
            Map<String, Object> result = new HashMap<>();
            result.put("message", "更新成功");
            result.put("ticketId", updatedTicket.getId());
            return ResponseEntity.ok(result);
        } catch (RuntimeException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @PostMapping("/tickets/{ticketId}/timeslots")
    public ResponseEntity<?> createTimeSlot(@PathVariable Long ticketId, @RequestBody TimeSlot timeSlot) {
        try {
            Ticket ticket = ticketService.getTicketById(ticketId);
            timeSlot.setTicket(ticket);
            TimeSlot createdSlot = ticketService.createTimeSlot(timeSlot);
            Map<String, Object> result = new HashMap<>();
            result.put("message", "创建成功");
            result.put("timeSlotId", createdSlot.getId());
            return ResponseEntity.ok(result);
        } catch (RuntimeException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @PostMapping("/tickets/{ticketId}/generate-timeslots")
    public ResponseEntity<?> generateDefaultTimeSlots(@PathVariable Long ticketId) {
        try {
            ticketService.generateDefaultTimeSlots(ticketId);
            Map<String, Object> result = new HashMap<>();
            result.put("message", "时间段生成成功");
            return ResponseEntity.ok(result);
        } catch (RuntimeException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @GetMapping("/tickets/{ticketId}/timeslots")
    public ResponseEntity<List<Map<String, Object>>> getAllTimeSlotsByTicket(@PathVariable Long ticketId) {
        List<TimeSlot> timeSlots = ticketService.getAllTimeSlotsByTicket(ticketId);
        List<Map<String, Object>> result = timeSlots.stream().map(slot -> {
            Map<String, Object> map = new HashMap<>();
            map.put("id", slot.getId());
            map.put("date", slot.getDate());
            map.put("startTime", slot.getStartTime());
            map.put("endTime", slot.getEndTime());
            map.put("totalStock", slot.getTotalStock());
            map.put("remainingStock", slot.getRemainingStock());
            map.put("bookedCount", slot.getBookedCount());
            return map;
        }).collect(Collectors.toList());
        return ResponseEntity.ok(result);
    }

    private Map<String, Object> convertToOrderMap(BookingOrder order) {
        Map<String, Object> map = new HashMap<>();
        map.put("id", order.getId());
        map.put("orderNo", order.getOrderNo());
        map.put("userId", order.getUser().getId());
        map.put("username", order.getUser().getUsername());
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
