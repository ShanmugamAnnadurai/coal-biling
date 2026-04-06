package com.coalbilling.controller;

import com.coalbilling.model.Bill;
import com.coalbilling.model.DashboardSummary;
import com.coalbilling.service.BillService;
import com.coalbilling.service.StockService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final BillService billService;
    private final StockService stockService;

    public DashboardController(BillService billService, StockService stockService) {
        this.billService = billService;
        this.stockService = stockService;
    }

    @GetMapping
    public ResponseEntity<DashboardSummary> getDashboard() {
        List<Bill> todaysBills = billService.getTodaysBills();
        double todaysSales = todaysBills.stream().mapToDouble(Bill::getTotalAmount).sum();
        double currentStock = stockService.getCurrentStock();
        double soldToday = stockService.getSoldToday();

        DashboardSummary summary = DashboardSummary.builder()
                .todaysSales(Math.round(todaysSales * 100.0) / 100.0)
                .todaysBillCount(todaysBills.size())
                .currentStock(currentStock)
                .soldToday(Math.round(soldToday * 100.0) / 100.0)
                .todaysBills(todaysBills)
                .build();

        return ResponseEntity.ok(summary);
    }
}
