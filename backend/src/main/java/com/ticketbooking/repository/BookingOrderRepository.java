package com.ticketbooking.repository;

import com.ticketbooking.entity.BookingOrder;
import com.ticketbooking.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface BookingOrderRepository extends JpaRepository<BookingOrder, Long> {
    List<BookingOrder> findByUserOrderByCreatedAtDesc(User user);
    
    List<BookingOrder> findByUserIdOrderByCreatedAtDesc(Long userId);
    
    Optional<BookingOrder> findByOrderNo(String orderNo);

    @Query("SELECT bo FROM BookingOrder bo JOIN FETCH bo.user JOIN FETCH bo.ticket JOIN FETCH bo.timeSlot WHERE bo.id = :id")
    Optional<BookingOrder> findByIdWithDetails(@Param("id") Long id);

    @Query("SELECT bo FROM BookingOrder bo JOIN FETCH bo.user JOIN FETCH bo.ticket JOIN FETCH bo.timeSlot WHERE bo.orderNo = :orderNo")
    Optional<BookingOrder> findByOrderNoWithDetails(@Param("orderNo") String orderNo);

    @Query("SELECT bo FROM BookingOrder bo JOIN FETCH bo.user JOIN FETCH bo.ticket JOIN FETCH bo.timeSlot ORDER BY bo.createdAt DESC")
    List<BookingOrder> findAllWithDetails();

    @Query("SELECT bo FROM BookingOrder bo JOIN FETCH bo.user JOIN FETCH bo.ticket JOIN FETCH bo.timeSlot WHERE bo.user.id = :userId ORDER BY bo.createdAt DESC")
    List<BookingOrder> findByUserIdWithDetails(@Param("userId") Long userId);
}
