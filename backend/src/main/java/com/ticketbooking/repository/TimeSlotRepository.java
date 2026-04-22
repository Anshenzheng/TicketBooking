package com.ticketbooking.repository;

import com.ticketbooking.entity.TimeSlot;
import com.ticketbooking.entity.Ticket;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import jakarta.persistence.LockModeType;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface TimeSlotRepository extends JpaRepository<TimeSlot, Long> {
    List<TimeSlot> findByTicketAndDateOrderByStartTime(Ticket ticket, LocalDate date);
    
    List<TimeSlot> findByTicketIdAndDateOrderByStartTime(Long ticketId, LocalDate date);
    
    List<TimeSlot> findByTicketIdOrderByDateDescStartTimeDesc(Long ticketId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT ts FROM TimeSlot ts WHERE ts.id = :id")
    Optional<TimeSlot> findByIdWithLock(@Param("id") Long id);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT ts FROM TimeSlot ts WHERE ts.ticket.id = :ticketId AND ts.date = :date AND ts.startTime = :startTime")
    Optional<TimeSlot> findByTicketIdAndDateAndStartTimeWithLock(
            @Param("ticketId") Long ticketId,
            @Param("date") LocalDate date,
            @Param("startTime") java.time.LocalTime startTime
    );
}
