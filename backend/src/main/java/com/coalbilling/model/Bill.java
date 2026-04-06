package com.coalbilling.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Bill {
    private long id;
    private String customerName;
    private double quantity;       // in tons
    private double pricePerTon;
    private double totalAmount;
    private String dateTime;       // ISO format: yyyy-MM-dd'T'HH:mm:ss
}
