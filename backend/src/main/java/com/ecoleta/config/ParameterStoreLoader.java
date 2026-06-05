package com.ecoleta.config;

import software.amazon.awssdk.auth.credentials.DefaultCredentialsProvider;
import software.amazon.awssdk.regions.Region;
import software.amazon.awssdk.services.ssm.SsmClient;
import software.amazon.awssdk.services.ssm.model.GetParameterRequest;

public final class ParameterStoreLoader {

    private static final String DEFAULT_REGION = "us-east-2";

    private ParameterStoreLoader() {
    }

    public static void load() {
        try (SsmClient ssm = SsmClient.builder()
                .region(resolveRegion())
                .credentialsProvider(DefaultCredentialsProvider.create())
                .build()) {

            String user = getParameter(ssm, "USERMONGO");
            String pass = getParameter(ssm, "PASS_MONGODB");

            System.setProperty("USERMONGO", user);
            System.setProperty("PASS_MONGODB", pass);

            System.out.println("Parâmetros carregados do Parameter Store com sucesso.");
        } catch (Exception e) {
            System.err.println("Erro ao carregar parâmetros do Parameter Store: " + e.getMessage());
        }
    }

    private static String getParameter(SsmClient ssm, String parameterName) {
        return ssm.getParameter(GetParameterRequest.builder()
                .name(parameterName)
                .withDecryption(true)
                .build()).parameter().value();
    }

    private static Region resolveRegion() {
        String region = System.getenv("AWS_REGION");
        if (region == null || region.isBlank()) {
            region = System.getProperty("aws.region");
        }
        if (region == null || region.isBlank()) {
            region = DEFAULT_REGION;
        }
        return Region.of(region);
    }
}
