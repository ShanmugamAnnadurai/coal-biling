package com.coalbilling.repository;

import com.coalbilling.model.Customer;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Repository;

import java.sql.PreparedStatement;
import java.sql.Statement;
import java.util.List;
import java.util.Optional;

@Repository
public class CustomerRepository {

    private final JdbcTemplate jdbcTemplate;

    private static final RowMapper<Customer> ROW_MAPPER = (rs, rowNum) -> Customer.builder()
            .id(rs.getLong("id"))
            .name(rs.getString("name"))
            .phone(rs.getString("phone"))
            .totalPurchases(rs.getDouble("total_purchases"))
            .totalOrders(rs.getInt("total_orders"))
            .lastPurchaseDate(rs.getString("last_purchase_date"))
            .build();

    public CustomerRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public long save(Customer customer) {
        KeyHolder keyHolder = new GeneratedKeyHolder();
        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(
                    "INSERT INTO customers (name, phone, total_purchases, total_orders, last_purchase_date) VALUES (?, ?, ?, ?, ?)",
                    Statement.RETURN_GENERATED_KEYS);
            ps.setString(1, customer.getName());
            ps.setString(2, customer.getPhone());
            ps.setDouble(3, customer.getTotalPurchases());
            ps.setInt(4, customer.getTotalOrders());
            ps.setString(5, customer.getLastPurchaseDate());
            return ps;
        }, keyHolder);
        return keyHolder.getKey().longValue();
    }

    public List<Customer> findAll() {
        return jdbcTemplate.query("SELECT * FROM customers ORDER BY name", ROW_MAPPER);
    }

    public Optional<Customer> findByNameIgnoreCase(String name) {
        List<Customer> results = jdbcTemplate.query(
                "SELECT * FROM customers WHERE LOWER(name) = LOWER(?)",
                ROW_MAPPER, name);
        return results.isEmpty() ? Optional.empty() : Optional.of(results.get(0));
    }

    public void update(Customer customer) {
        jdbcTemplate.update(
                "UPDATE customers SET name = ?, phone = ?, total_purchases = ?, total_orders = ?, last_purchase_date = ? WHERE id = ?",
                customer.getName(), customer.getPhone(), customer.getTotalPurchases(),
                customer.getTotalOrders(), customer.getLastPurchaseDate(), customer.getId());
    }

    public void deleteById(long id) {
        jdbcTemplate.update("DELETE FROM customers WHERE id = ?", id);
    }
}
