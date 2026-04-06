package com.coalbilling;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class CoalBillingApplication {

    public static void main(String[] args) {
        SpringApplication.run(CoalBillingApplication.class, args);
    }
}
