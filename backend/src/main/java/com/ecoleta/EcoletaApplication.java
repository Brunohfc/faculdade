package com.ecoleta;

import com.ecoleta.config.ParameterStoreLoader;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class EcoletaApplication {

    public static void main(String[] args) {
        ParameterStoreLoader.load();
        SpringApplication.run(EcoletaApplication.class, args);
    }
}
