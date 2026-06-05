package com.ecoleta.model;

import jakarta.annotation.Nullable;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "pontos_coleta")
public class PontoColeta {

    @Id
    private String id;

    private String nome;

    private String endereco;

    @Nullable
    private Double latitude;
    @Nullable
    private Double longitude;

    private List<String> tiposAceitos; // IDs ou nomes dos tipos de eletrônicos aceitos

    private String horarioFuncionamento; // Ex: "Seg-Sex: 08:00-18:00, Sáb: 08:00-12:00"

    private String telefone;

    private boolean ativo = true;
}
