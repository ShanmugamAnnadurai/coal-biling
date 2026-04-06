package com.coalbilling.config;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.jdbc.core.JdbcTemplate;
import org.sqlite.SQLiteDataSource;

import javax.sql.DataSource;

@Configuration
public class DatabaseConfig {

    @Bean
    public DataSource dataSource() {
        SQLiteDataSource dataSource = new SQLiteDataSource();
        dataSource.setUrl("jdbc:sqlite:coal_billing.db");
        return dataSource;
    }

    @Bean
    public CommandLineRunner init(JdbcTemplate jdbcTemplate) {
        return args -> {
            jdbcTemplate.execute("PRAGMA journal_mode=WAL;");
        };
    }
}
