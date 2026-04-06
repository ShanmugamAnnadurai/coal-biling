package com.coalbilling.service;

import com.coalbilling.model.Bill;
import com.coalbilling.model.Customer;
import com.coalbilling.repository.CustomerRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Optional;

@Service
public class CustomerService {

    private static final Logger log = LoggerFactory.getLogger(CustomerService.class);
    private final CustomerRepository customerRepository;

    @Autowired(required = false)
    private DbSyncService dbSyncService;

    public CustomerService(CustomerRepository customerRepository) {
        this.customerRepository = customerRepository;
    }

    public List<Customer> getAllCustomers() {
        return customerRepository.findAll();
    }

    public Customer addCustomer(Customer customer) {
        if (customer.getTotalPurchases() == 0) customer.setTotalPurchases(0);
        if (customer.getTotalOrders() == 0) customer.setTotalOrders(0);

        long id = customerRepository.save(customer);
        customer.setId(id);
        log.info("Customer added: {}", customer.getName());
        if (dbSyncService != null) dbSyncService.markDirty();
        return customer;
    }

    public void updateCustomerFromBill(Bill bill) {
        String today = LocalDate.now().format(DateTimeFormatter.ISO_LOCAL_DATE);
        Optional<Customer> existing = customerRepository.findByNameIgnoreCase(bill.getCustomerName());

        if (existing.isPresent()) {
            Customer customer = existing.get();
            customer.setTotalPurchases(customer.getTotalPurchases() + bill.getTotalAmount());
            customer.setTotalOrders(customer.getTotalOrders() + 1);
            customer.setLastPurchaseDate(today);
            customerRepository.update(customer);
            if (dbSyncService != null) dbSyncService.markDirty();
        } else {
            Customer newCustomer = Customer.builder()
                    .name(bill.getCustomerName())
                    .phone("")
                    .totalPurchases(bill.getTotalAmount())
                    .totalOrders(1)
                    .lastPurchaseDate(today)
                    .build();
            long newId = customerRepository.save(newCustomer);
            newCustomer.setId(newId);
            if (dbSyncService != null) dbSyncService.markDirty();
        }
    }

    public void deleteCustomer(long id) {
        customerRepository.deleteById(id);
        if (dbSyncService != null) dbSyncService.markDirty();
    }
}
