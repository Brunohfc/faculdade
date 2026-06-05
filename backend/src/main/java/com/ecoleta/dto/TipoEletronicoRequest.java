package com.ecoleta.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class TipoEletronicoRequest {

    @NotBlank(message = "Nome do tipo é obrigatório")
    private String nome;

    private String descricao;

    private String icone;
}
