package com.ecoleta.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.index.Indexed;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "tipos_eletronicos")
public class TipoEletronico {

    @Id
    private String id;

    @Indexed(unique = true)
    private String nome; // Ex: CELULAR, COMPUTADOR, TABLET, PILHAS, BATERIAS

    private String descricao;

    private String icone; // Nome do ícone para o frontend (ex: "smartphone", "computer")
}
