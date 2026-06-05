package com.ecoleta.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI customOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("EcoLeta API - Sistema de Coleta de Lixo Eletrônico")
                        .version("1.0.0")
                        .description("API para gerenciamento de pontos de coleta de lixo eletrônico em Anápolis-GO. "
                                + "Projeto acadêmico alinhado à ODS 11 - Cidades e Comunidades Sustentáveis.")
                        .contact(new Contact()
                                .name("Equipe EcoLeta")
                                .email("ecoleta@faculdade.edu.br"))
                        .license(new License()
                                .name("MIT License")
                                .url("https://opensource.org/licenses/MIT")))
                .addSecurityItem(new SecurityRequirement().addList("Bearer Authentication"))
                .components(new Components()
                        .addSecuritySchemes("Bearer Authentication",
                                new SecurityScheme()
                                        .type(SecurityScheme.Type.HTTP)
                                        .bearerFormat("JWT")
                                        .scheme("bearer")
                                        .description("Insira o token JWT obtido no endpoint /api/auth/login")));
    }
}
