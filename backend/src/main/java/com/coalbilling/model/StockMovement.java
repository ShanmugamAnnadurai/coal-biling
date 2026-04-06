package com.coalbilling.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StockMovement {
    private long id;
    private String type;           // "IN" or "OUT"
    private double quantity;       // in tons
    private String date;           // yyyy-MM-dd
    private String notes;
    private String dateTime;       // ISO format: yyyy-MM-dd'T'HH:mm:ss
}
