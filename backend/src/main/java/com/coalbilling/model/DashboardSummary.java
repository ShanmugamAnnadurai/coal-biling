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
public class DashboardSummary {
    private double todaysSales;
    private int todaysBillCount;
    private double currentStock;
    private double soldToday;
    private List<Bill> todaysBills;
}
