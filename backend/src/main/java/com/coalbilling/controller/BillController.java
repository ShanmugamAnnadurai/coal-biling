package com.coalbilling.controller;

import com.coalbilling.model.Bill;
import com.coalbilling.service.BillService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bills")
public class BillController {

    private final BillService billService;

    public BillController(BillService billService) {
        this.billService = billService;
    }

    @PostMapping
    public ResponseEntity<Bill> createBill(@Valid @RequestBody Bill bill) {
        return ResponseEntity.ok(billService.createBill(bill));
    }

    @GetMapping
    public ResponseEntity<List<Bill>> getBills(@RequestParam(defaultValue = "7") int days) {
        return ResponseEntity.ok(billService.getBillsByDateRange(days));
    }

    @GetMapping("/all")
    public ResponseEntity<List<Bill>> getAllBills() {
        return ResponseEntity.ok(billService.getAllBills());
    }

    @GetMapping("/today")
    public ResponseEntity<List<Bill>> getTodaysBills() {
        return ResponseEntity.ok(billService.getTodaysBills());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteBill(@PathVariable long id) {
        billService.deleteBill(id);
        return ResponseEntity.ok().build();
    }
}
