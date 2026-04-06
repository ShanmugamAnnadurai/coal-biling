package com.coalbilling.repository;

import com.coalbilling.model.StockMovement;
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
public class StockMovementRepository {

    private final JdbcTemplate jdbcTemplate;

    private static final RowMapper<StockMovement> ROW_MAPPER = (rs, rowNum) -> StockMovement.builder()
            .id(rs.getLong("id"))
            .type(rs.getString("type"))
            .quantity(rs.getDouble("quantity"))
            .date(rs.getString("date"))
            .notes(rs.getString("notes"))
            .dateTime(rs.getString("date_time"))
            .build();

    public StockMovementRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public long save(StockMovement movement) {
        KeyHolder keyHolder = new GeneratedKeyHolder();
        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(
                    "INSERT INTO stock_movements (type, quantity, date, notes, date_time) VALUES (?, ?, ?, ?, ?)",
                    Statement.RETURN_GENERATED_KEYS);
            ps.setString(1, movement.getType());
            ps.setDouble(2, movement.getQuantity());
            ps.setString(3, movement.getDate());
            ps.setString(4, movement.getNotes());
            ps.setString(5, movement.getDateTime());
            return ps;
        }, keyHolder);
        return keyHolder.getKey().longValue();
    }

    public List<StockMovement> findAll() {
        return jdbcTemplate.query("SELECT * FROM stock_movements ORDER BY date_time DESC", ROW_MAPPER);
    }

    public List<StockMovement> findByDaysBack(int days) {
        String cutoff = LocalDate.now().minusDays(days).format(DateTimeFormatter.ISO_LOCAL_DATE);
        return jdbcTemplate.query(
                "SELECT * FROM stock_movements WHERE date_time >= ? ORDER BY date_time DESC",
                ROW_MAPPER, cutoff);
    }

    public List<StockMovement> findByDateRange(String fromDate, String toDate) {
        return jdbcTemplate.query(
                "SELECT * FROM stock_movements WHERE date_time >= ? AND date_time < ? ORDER BY date_time DESC",
                ROW_MAPPER, fromDate, toDate + "T23:59:59");
    }

    public double calculateCurrentStock() {
        Double result = jdbcTemplate.queryForObject(
                "SELECT COALESCE(SUM(CASE WHEN type = 'IN' THEN quantity WHEN type = 'OUT' THEN -quantity ELSE 0 END), 0) FROM stock_movements",
                Double.class);
        return result != null ? Math.round(result * 100.0) / 100.0 : 0.0;
    }

    public double calculateSoldToday() {
        String today = LocalDate.now().format(DateTimeFormatter.ISO_LOCAL_DATE);
        Double result = jdbcTemplate.queryForObject(
                "SELECT COALESCE(SUM(quantity), 0) FROM stock_movements WHERE type = 'OUT' AND date = ?",
                Double.class, today);
        return result != null ? result : 0.0;
    }
}
