package com.coalbilling.service;

import com.coalbilling.model.StockMovement;
import com.coalbilling.repository.StockMovementRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
public class StockService {

    private static final Logger log = LoggerFactory.getLogger(StockService.class);
    private final StockMovementRepository stockMovementRepository;

    @Autowired(required = false)
    private DbSyncService dbSyncService;

    public StockService(StockMovementRepository stockMovementRepository) {
        this.stockMovementRepository = stockMovementRepository;
    }

    public StockMovement recordMovement(StockMovement movement) {
        movement.setDateTime(LocalDateTime.now().format(DateTimeFormatter.ISO_LOCAL_DATE_TIME));
        if (movement.getDate() == null || movement.getDate().isEmpty()) {
            movement.setDate(LocalDate.now().format(DateTimeFormatter.ISO_LOCAL_DATE));
        }

        long id = stockMovementRepository.save(movement);
        movement.setId(id);
        log.info("Stock movement recorded: {} {} tons", movement.getType(), movement.getQuantity());
        if (dbSyncService != null) dbSyncService.markDirty();
        return movement;
    }

    public List<StockMovement> getAllMovements() {
        return stockMovementRepository.findAll();
    }

    public List<StockMovement> getMovementsByDays(int days) {
        return stockMovementRepository.findByDaysBack(days);
    }

    public List<StockMovement> getMovementsByDateRange(String fromDate, String toDate) {
        return stockMovementRepository.findByDateRange(fromDate, toDate);
    }

    public double getCurrentStock() {
        return stockMovementRepository.calculateCurrentStock();
    }

    public double getSoldToday() {
        return stockMovementRepository.calculateSoldToday();
    }
}
