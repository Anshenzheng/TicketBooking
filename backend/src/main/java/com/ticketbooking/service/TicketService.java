package com.ticketbooking.service;

import com.ticketbooking.entity.TimeSlot;
import com.ticketbooking.entity.Ticket;
import com.ticketbooking.repository.TimeSlotRepository;
import com.ticketbooking.repository.TicketRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Service
public class TicketService {

    @Autowired
    private TicketRepository ticketRepository;

    @Autowired
    private TimeSlotRepository timeSlotRepository;

    public List<Ticket> getAllActiveTickets() {
        return ticketRepository.findByActiveTrue();
    }

    public List<Ticket> getAllTickets() {
        return ticketRepository.findAll();
    }

    public Ticket getTicketById(Long id) {
        return ticketRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("门票不存在"));
    }

    public List<TimeSlot> getTimeSlotsByTicketAndDate(Long ticketId, LocalDate date) {
        Ticket ticket = getTicketById(ticketId);
        return timeSlotRepository.findByTicketAndDateOrderByStartTime(ticket, date);
    }

    @Transactional
    public Ticket createTicket(Ticket ticket) {
        return ticketRepository.save(ticket);
    }

    @Transactional
    public Ticket updateTicket(Long id, Ticket ticketDetails) {
        Ticket ticket = getTicketById(id);
        ticket.setName(ticketDetails.getName());
        ticket.setDescription(ticketDetails.getDescription());
        ticket.setPrice(ticketDetails.getPrice());
        ticket.setDefaultStock(ticketDetails.getDefaultStock());
        ticket.setActive(ticketDetails.getActive());
        return ticketRepository.save(ticket);
    }

    @Transactional
    public TimeSlot createTimeSlot(TimeSlot timeSlot) {
        timeSlot.setRemainingStock(timeSlot.getTotalStock());
        timeSlot.setBookedCount(0);
        return timeSlotRepository.save(timeSlot);
    }

    @Transactional
    public TimeSlot updateTimeSlot(Long id, TimeSlot timeSlotDetails) {
        TimeSlot timeSlot = timeSlotRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("时间段不存在"));
        timeSlot.setDate(timeSlotDetails.getDate());
        timeSlot.setStartTime(timeSlotDetails.getStartTime());
        timeSlot.setEndTime(timeSlotDetails.getEndTime());
        timeSlot.setTotalStock(timeSlotDetails.getTotalStock());
        timeSlot.setRemainingStock(timeSlotDetails.getRemainingStock());
        return timeSlotRepository.save(timeSlot);
    }

    public List<TimeSlot> getAllTimeSlotsByTicket(Long ticketId) {
        return timeSlotRepository.findByTicketIdOrderByDateDescStartTimeDesc(ticketId);
    }

    @Transactional
    public void generateDefaultTimeSlots(Long ticketId) {
        Ticket ticket = getTicketById(ticketId);
        LocalDate today = LocalDate.now();
        
        LocalTime[][] timeSlots = {
            {LocalTime.of(8, 0), LocalTime.of(10, 0)},
            {LocalTime.of(10, 0), LocalTime.of(12, 0)},
            {LocalTime.of(13, 0), LocalTime.of(15, 0)},
            {LocalTime.of(15, 0), LocalTime.of(17, 0)}
        };

        for (int i = 0; i < 7; i++) {
            LocalDate date = today.plusDays(i);
            for (LocalTime[] slot : timeSlots) {
                TimeSlot timeSlot = new TimeSlot();
                timeSlot.setTicket(ticket);
                timeSlot.setDate(date);
                timeSlot.setStartTime(slot[0]);
                timeSlot.setEndTime(slot[1]);
                timeSlot.setTotalStock(ticket.getDefaultStock());
                timeSlot.setRemainingStock(ticket.getDefaultStock());
                timeSlot.setBookedCount(0);
                try {
                    timeSlotRepository.save(timeSlot);
                } catch (Exception e) {
                    // 忽略重复的时间段
                }
            }
        }
    }
}
