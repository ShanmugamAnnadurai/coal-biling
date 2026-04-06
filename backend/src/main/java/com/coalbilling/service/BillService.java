package com.coalbilling.service;

import com.coalbilling.model.Bill;
import com.coalbilling.repository.BillRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
public class BillService {

    private static final Logger log = LoggerFactory.getLogger(BillService.class);
    private final BillRepository billRepository;
    private final CustomerService customerService;

    @Autowired(required = false)
    private DbSyncService dbSyncService;

    public BillService(BillRepository billRepository, CustomerService customerService) {
        this.billRepository = billRepository;
        this.customerService = customerService;
    }

    public Bill createBill(Bill bill) {
        bill.setTotalAmount(bill.getQuantity() * bill.getPricePerTon());
        bill.setDateTime(LocalDateTime.now().format(DateTimeFormatter.ISO_LOCAL_DATE_TIME));

        long id = billRepository.save(bill);
        bill.setId(id);

        // Update customer record
        customerService.updateCustomerFromBill(bill);

        log.info("Bill created: {} for customer: {}", bill.getId(), bill.getCustomerName());
        if (dbSyncService != null) dbSyncService.markDirty();
        return bill;
    }

    public List<Bill> getAllBills() {
        return billRepository.findAll();
    }

    public List<Bill> getBillsByDateRange(int days) {
        return billRepository.findByDaysBack(days);
    }

    public List<Bill> getBillsByDateRange(String fromDate, String toDate) {
        return billRepository.findByDateRange(fromDate, toDate);
    }

    public List<Bill> getTodaysBills() {
        return billRepository.findToday();
    }

    public void deleteBill(long id) {
        billRepository.deleteById(id);
        if (dbSyncService != null) dbSyncService.markDirty();
    }
}
