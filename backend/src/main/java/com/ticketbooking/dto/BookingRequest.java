package com.ticketbooking.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import lombok.Data;

@Data
public class BookingRequest {
    @NotNull(message = "门票ID不能为空")
    private Long ticketId;

    @NotNull(message = "时间段ID不能为空")
    private Long timeSlotId;

    @NotBlank(message = "游客姓名不能为空")
    private String visitorName;

    @NotBlank(message = "身份证号不能为空")
    @Pattern(regexp = "^\\d{17}[\\dXx]$", message = "身份证号格式不正确")
    private String visitorIdCard;

    @NotBlank(message = "手机号不能为空")
    @Pattern(regexp = "^1[3-9]\\d{9}$", message = "手机号格式不正确")
    private String visitorPhone;

    @NotNull(message = "购买数量不能为空")
    private Integer quantity;
}
