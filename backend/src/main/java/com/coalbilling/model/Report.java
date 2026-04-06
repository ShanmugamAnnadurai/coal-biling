package com.coalbilling.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Report {
    private String fromDate;
    private String toDate;
    private double totalSales;
    private int totalBills;
    private double totalQuantitySold;
    private double totalStockIn;
    private double totalStockOut;
    private List<Bill> bills;
    private List<StockMovement> stockMovements;
}
