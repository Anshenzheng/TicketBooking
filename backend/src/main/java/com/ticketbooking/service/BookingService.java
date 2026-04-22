package com.ticketbooking.service;

import com.ticketbooking.dto.BookingRequest;
import com.ticketbooking.entity.BookingOrder;
import com.ticketbooking.entity.TimeSlot;
import com.ticketbooking.entity.Ticket;
import com.ticketbooking.entity.User;
import com.ticketbooking.repository.BookingOrderRepository;
import com.ticketbooking.repository.TimeSlotRepository;
import com.ticketbooking.repository.TicketRepository;
import com.ticketbooking.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Optional;
import java.util.Random;

@Service
public class BookingService {

    @Autowired
    private BookingOrderRepository bookingOrderRepository;

    @Autowired
    private TimeSlotRepository timeSlotRepository;

    @Autowired
    private TicketRepository ticketRepository;

    @Autowired
    private UserRepository userRepository;

    private final Random random = new Random();
    private final DateTimeFormatter orderNoFormatter = DateTimeFormatter.ofPattern("yyyyMMddHHmmss");

    @Transactional
    public BookingOrder createBooking(BookingRequest request, Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("用户不存在"));

        Ticket ticket = ticketRepository.findById(request.getTicketId())
                .orElseThrow(() -> new RuntimeException("门票不存在"));

        if (!ticket.getActive()) {
            throw new RuntimeException("该门票已下架");
        }

        TimeSlot timeSlot = timeSlotRepository.findByIdWithLock(request.getTimeSlotId())
                .orElseThrow(() -> new RuntimeException("时间段不存在"));

        if (timeSlot.getRemainingStock() < request.getQuantity()) {
            throw new RuntimeException("库存不足，剩余库存：" + timeSlot.getRemainingStock());
        }

        timeSlot.setRemainingStock(timeSlot.getRemainingStock() - request.getQuantity());
        timeSlot.setBookedCount(timeSlot.getBookedCount() + request.getQuantity());
        timeSlotRepository.save(timeSlot);

        BookingOrder order = new BookingOrder();
        order.setOrderNo(generateOrderNo());
        order.setUser(user);
        order.setTicket(ticket);
        order.setTimeSlot(timeSlot);
        order.setVisitorName(request.getVisitorName());
        order.setVisitorIdCard(request.getVisitorIdCard());
        order.setVisitorPhone(request.getVisitorPhone());
        order.setQuantity(request.getQuantity());
        order.setTotalAmount(ticket.getPrice().multiply(new BigDecimal(request.getQuantity())));
        order.setStatus(BookingOrder.OrderStatus.PAID);

        return bookingOrderRepository.save(order);
    }

    @Transactional
    public BookingOrder cancelOrder(Long orderId, Long userId) {
        BookingOrder order = bookingOrderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("订单不存在"));

        if (!order.getUser().getId().equals(userId) && !isAdmin(userId)) {
            throw new RuntimeException("无权取消该订单");
        }

        if (order.getStatus() != BookingOrder.OrderStatus.PAID) {
            throw new RuntimeException("只有已支付的订单才能取消");
        }

        TimeSlot timeSlot = order.getTimeSlot();
        timeSlot.setRemainingStock(timeSlot.getRemainingStock() + order.getQuantity());
        timeSlot.setBookedCount(timeSlot.getBookedCount() - order.getQuantity());
        timeSlotRepository.save(timeSlot);

        order.setStatus(BookingOrder.OrderStatus.CANCELLED);
        return bookingOrderRepository.save(order);
    }

    public BookingOrder getOrderById(Long orderId) {
        return bookingOrderRepository.findByIdWithDetails(orderId)
                .orElseThrow(() -> new RuntimeException("订单不存在"));
    }

    public BookingOrder getOrderByOrderNo(String orderNo) {
        return bookingOrderRepository.findByOrderNoWithDetails(orderNo)
                .orElseThrow(() -> new RuntimeException("订单不存在"));
    }

    public List<BookingOrder> getUserOrders(Long userId) {
        return bookingOrderRepository.findByUserIdWithDetails(userId);
    }

    public List<BookingOrder> getAllOrders() {
        return bookingOrderRepository.findAllWithDetails();
    }

    @Transactional
    public BookingOrder verifyOrder(Long orderId, Long adminId) {
        BookingOrder order = bookingOrderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("订单不存在"));

        if (order.getStatus() != BookingOrder.OrderStatus.PAID) {
            throw new RuntimeException("订单状态不正确，无法核验");
        }

        User admin = userRepository.findById(adminId)
                .orElseThrow(() -> new RuntimeException("管理员不存在"));

        order.setStatus(BookingOrder.OrderStatus.VERIFIED);
        order.setVerifiedAt(LocalDateTime.now());
        order.setVerifiedBy(admin.getUsername());

        return bookingOrderRepository.save(order);
    }

    private String generateOrderNo() {
        String timestamp = LocalDateTime.now().format(orderNoFormatter);
        String randomStr = String.format("%06d", random.nextInt(1000000));
        return "TB" + timestamp + randomStr;
    }

    private boolean isAdmin(Long userId) {
        Optional<User> user = userRepository.findById(userId);
        return user.isPresent() && user.get().getRole() == User.Role.ROLE_ADMIN;
    }
}
