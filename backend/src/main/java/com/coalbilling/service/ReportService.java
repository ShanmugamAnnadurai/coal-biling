package com.coalbilling.service;

import com.coalbilling.model.Bill;
import com.coalbilling.model.Report;
import com.coalbilling.model.StockMovement;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ReportService {

    private final BillService billService;
    private final StockService stockService;

    public ReportService(BillService billService, StockService stockService) {
        this.billService = billService;
        this.stockService = stockService;
    }

    public Report generateReport(String fromDate, String toDate) {
        List<Bill> bills = billService.getBillsByDateRange(fromDate, toDate);
        List<StockMovement> movements = stockService.getMovementsByDateRange(fromDate, toDate);

        double totalSales = bills.stream().mapToDouble(Bill::getTotalAmount).sum();
        double totalQuantitySold = bills.stream().mapToDouble(Bill::getQuantity).sum();
        double totalStockIn = movements.stream()
                .filter(m -> "IN".equalsIgnoreCase(m.getType()))
                .mapToDouble(StockMovement::getQuantity).sum();
        double totalStockOut = movements.stream()
                .filter(m -> "OUT".equalsIgnoreCase(m.getType()))
                .mapToDouble(StockMovement::getQuantity).sum();

        return Report.builder()
                .fromDate(fromDate)
                .toDate(toDate)
                .totalSales(Math.round(totalSales * 100.0) / 100.0)
                .totalBills(bills.size())
                .totalQuantitySold(Math.round(totalQuantitySold * 100.0) / 100.0)
                .totalStockIn(Math.round(totalStockIn * 100.0) / 100.0)
                .totalStockOut(Math.round(totalStockOut * 100.0) / 100.0)
                .bills(bills)
                .stockMovements(movements)
                .build();
    }
}
