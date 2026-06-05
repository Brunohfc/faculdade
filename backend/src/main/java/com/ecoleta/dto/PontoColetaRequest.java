package com.ecoleta.dto;

import jakarta.annotation.Nullable;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.List;

@Data
public class PontoColetaRequest {

    @NotBlank(message = "Nome é obrigatório")
    private String nome;

    @NotBlank(message = "Endereço é obrigatório")
    private String endereco;

    @Nullable
    private Double latitude;

    @Nullable
    private Double longitude;

    @NotEmpty(message = "Pelo menos um tipo de eletrônico deve ser informado")
    private List<String> tiposAceitos;

    private String horarioFuncionamento;

    private String telefone;
}
