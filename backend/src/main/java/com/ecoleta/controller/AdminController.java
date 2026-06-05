package com.ecoleta.controller;

import com.ecoleta.dto.PontoColetaRequest;
import com.ecoleta.dto.TipoEletronicoRequest;
import com.ecoleta.model.PontoColeta;
import com.ecoleta.model.TipoEletronico;
import com.ecoleta.service.PontoColetaService;
import com.ecoleta.service.TipoEletronicoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@Tag(name = "Admin", description = "Endpoints administrativos - REQUEREM autenticação JWT (role: ADMIN)")
@SecurityRequirement(name = "Bearer Authentication")
public class AdminController {

    @Autowired
    private PontoColetaService pontoColetaService;

    @Autowired
    private TipoEletronicoService tipoEletronicoService;

    // ===================== PONTOS DE COLETA =====================

    @PostMapping("/pontos")
    @Operation(summary = "Criar ponto de coleta", description = "Cria um novo ponto de coleta de lixo eletrônico")
    public ResponseEntity<PontoColeta> criarPonto(@Valid @RequestBody PontoColetaRequest request) {
        PontoColeta ponto = pontoColetaService.criar(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(ponto);
    }

    @PutMapping("/pontos/{id}")
    @Operation(summary = "Atualizar ponto de coleta", description = "Atualiza os dados de um ponto de coleta existente")
    public ResponseEntity<?> atualizarPonto(@PathVariable String id,
                                            @Valid @RequestBody PontoColetaRequest request) {
        return pontoColetaService.atualizar(id, request)
                .map(ponto -> ResponseEntity.ok((Object) ponto))
                .orElse(ResponseEntity.status(404)
                        .body(Map.of("erro", "Ponto de coleta não encontrado")));
    }

    @DeleteMapping("/pontos/{id}")
    @Operation(summary = "Remover ponto de coleta", description = "Remove (desativa) um ponto de coleta")
    public ResponseEntity<?> removerPonto(@PathVariable String id) {
        if (pontoColetaService.remover(id)) {
            return ResponseEntity.ok(Map.of("mensagem", "Ponto de coleta removido com sucesso"));
        }
        return ResponseEntity.status(404).body(Map.of("erro", "Ponto de coleta não encontrado"));
    }

    // ===================== TIPOS ELETRÔNICOS =====================

    @PostMapping("/tipos-eletronicos")
    @Operation(summary = "Adicionar tipo de eletrônico", description = "Adiciona um novo tipo de eletrônico aceito para descarte")
    public ResponseEntity<?> criarTipo(@Valid @RequestBody TipoEletronicoRequest request) {
        try {
            TipoEletronico tipo = tipoEletronicoService.criar(request);
            return ResponseEntity.status(HttpStatus.CREATED).body(tipo);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("erro", e.getMessage()));
        }
    }

    @DeleteMapping("/tipos-eletronicos/{id}")
    @Operation(summary = "Remover tipo de eletrônico", description = "Remove um tipo de eletrônico do sistema")
    public ResponseEntity<?> removerTipo(@PathVariable String id) {
        if (tipoEletronicoService.remover(id)) {
            return ResponseEntity.ok(Map.of("mensagem", "Tipo eletrônico removido com sucesso"));
        }
        return ResponseEntity.status(404).body(Map.of("erro", "Tipo eletrônico não encontrado"));
    }
}
