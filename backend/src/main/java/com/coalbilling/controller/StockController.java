package com.coalbilling.controller;

import com.coalbilling.model.StockMovement;
import com.coalbilling.service.StockService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/stock")
public class StockController {

    private final StockService stockService;

    public StockController(StockService stockService) {
        this.stockService = stockService;
    }

    @PostMapping("/movement")
    public ResponseEntity<StockMovement> recordMovement(@Valid @RequestBody StockMovement movement) {
        return ResponseEntity.ok(stockService.recordMovement(movement));
    }

    @GetMapping("/movements")
    public ResponseEntity<List<StockMovement>> getMovements(@RequestParam(defaultValue = "7") int days) {
        return ResponseEntity.ok(stockService.getMovementsByDays(days));
    }

    @GetMapping("/balance")
    public ResponseEntity<Map<String, Double>> getStockBalance() {
        return ResponseEntity.ok(Map.of("currentStock", stockService.getCurrentStock()));
    }

    @GetMapping("/sold-today")
    public ResponseEntity<Map<String, Double>> getSoldToday() {
        return ResponseEntity.ok(Map.of("soldToday", stockService.getSoldToday()));
    }
}
