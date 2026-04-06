package com.coalbilling.repository;

import com.coalbilling.model.Bill;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Repository;

import java.sql.PreparedStatement;
import java.sql.Statement;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Repository
public class BillRepository {

    private final JdbcTemplate jdbcTemplate;

    private static final RowMapper<Bill> ROW_MAPPER = (rs, rowNum) -> Bill.builder()
            .id(rs.getLong("id"))
            .customerName(rs.getString("customer_name"))
            .quantity(rs.getDouble("quantity"))
            .pricePerTon(rs.getDouble("price_per_ton"))
            .totalAmount(rs.getDouble("total_amount"))
            .dateTime(rs.getString("date_time"))
            .build();

    public BillRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public long save(Bill bill) {
        KeyHolder keyHolder = new GeneratedKeyHolder();
        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(
                    "INSERT INTO bills (customer_name, quantity, price_per_ton, total_amount, date_time) VALUES (?, ?, ?, ?, ?)",
                    Statement.RETURN_GENERATED_KEYS);
            ps.setString(1, bill.getCustomerName());
            ps.setDouble(2, bill.getQuantity());
            ps.setDouble(3, bill.getPricePerTon());
            ps.setDouble(4, bill.getTotalAmount());
            ps.setString(5, bill.getDateTime());
            return ps;
        }, keyHolder);
        return keyHolder.getKey().longValue();
    }

    public List<Bill> findAll() {
        return jdbcTemplate.query("SELECT * FROM bills ORDER BY date_time DESC", ROW_MAPPER);
    }

    public List<Bill> findByDaysBack(int days) {
        String cutoff = LocalDate.now().minusDays(days).format(DateTimeFormatter.ISO_LOCAL_DATE);
        return jdbcTemplate.query(
                "SELECT * FROM bills WHERE date_time >= ? ORDER BY date_time DESC",
                ROW_MAPPER, cutoff);
    }

    public List<Bill> findByDateRange(String fromDate, String toDate) {
        // toDate is inclusive — append end-of-day so BETWEEN captures the full day
        return jdbcTemplate.query(
                "SELECT * FROM bills WHERE date_time >= ? AND date_time < ? ORDER BY date_time DESC",
                ROW_MAPPER, fromDate, toDate + "T23:59:59");
    }

    public List<Bill> findToday() {
        String today = LocalDate.now().format(DateTimeFormatter.ISO_LOCAL_DATE);
        return jdbcTemplate.query(
                "SELECT * FROM bills WHERE date_time LIKE ? ORDER BY date_time DESC",
                ROW_MAPPER, today + "%");
    }

    public void deleteById(long id) {
        jdbcTemplate.update("DELETE FROM bills WHERE id = ?", id);
    }
}
