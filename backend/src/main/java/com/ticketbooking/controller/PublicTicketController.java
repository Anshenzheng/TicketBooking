package com.ticketbooking.controller;

import com.ticketbooking.entity.TimeSlot;
import com.ticketbooking.entity.Ticket;
import com.ticketbooking.service.TicketService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/public")
@CrossOrigin(origins = "http://localhost:4200")
public class PublicTicketController {

    @Autowired
    private TicketService ticketService;

    @GetMapping("/tickets")
    public ResponseEntity<List<Map<String, Object>>> getAllActiveTickets() {
        List<Ticket> tickets = ticketService.getAllActiveTickets();
        List<Map<String, Object>> result = tickets.stream().map(ticket -> {
            Map<String, Object> map = new HashMap<>();
            map.put("id", ticket.getId());
            map.put("name", ticket.getName());
            map.put("description", ticket.getDescription());
            map.put("price", ticket.getPrice());
            map.put("defaultStock", ticket.getDefaultStock());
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
            return ResponseEntity.ok(result);
        } catch (RuntimeException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @GetMapping("/tickets/{ticketId}/timeslots")
    public ResponseEntity<List<Map<String, Object>>> getTimeSlotsByTicketAndDate(
            @PathVariable Long ticketId,
            @RequestParam(required = false) String date) {
        try {
            LocalDate queryDate = date != null ? LocalDate.parse(date) : LocalDate.now();
            List<TimeSlot> timeSlots = ticketService.getTimeSlotsByTicketAndDate(ticketId, queryDate);
            List<Map<String, Object>> result = timeSlots.stream().map(slot -> {
                Map<String, Object> map = new HashMap<>();
                map.put("id", slot.getId());
                map.put("date", slot.getDate());
                map.put("startTime", slot.getStartTime());
                map.put("endTime", slot.getEndTime());
                map.put("totalStock", slot.getTotalStock());
                map.put("remainingStock", slot.getRemainingStock());
                map.put("bookedCount", slot.getBookedCount());
                map.put("available", slot.getRemainingStock() > 0);
                return map;
            }).collect(Collectors.toList());
            return ResponseEntity.ok(result);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }
}
