package com.ecoleta.controller;

import com.ecoleta.model.PontoColeta;
import com.ecoleta.model.TipoEletronico;
import com.ecoleta.service.PontoColetaService;
import com.ecoleta.service.TipoEletronicoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/public")
@Tag(name = "Público", description = "Endpoints públicos - NÃO requerem autenticação")
public class PublicController {

    @Autowired
    private PontoColetaService pontoColetaService;

    @Autowired
    private TipoEletronicoService tipoEletronicoService;

    @GetMapping("/pontos")
    @Operation(summary = "Listar pontos de coleta", description = "Retorna todos os pontos de coleta ativos")
    public ResponseEntity<List<PontoColeta>> listarPontos() {
        return ResponseEntity.ok(pontoColetaService.listarTodos());
    }

    @GetMapping("/pontos/{id}")
    @Operation(summary = "Detalhes de um ponto de coleta", description = "Retorna os detalhes de um ponto de coleta específico")
    public ResponseEntity<?> buscarPonto(@PathVariable String id) {
        return pontoColetaService.buscarPorId(id)
                .map(ponto -> ResponseEntity.ok((Object) ponto))
                .orElse(ResponseEntity.status(404)
                        .body(Map.of("erro", "Ponto de coleta não encontrado")));
    }

    @GetMapping("/pontos/proximos")
    @Operation(summary = "Buscar pontos próximos",
            description = "Retorna pontos de coleta dentro de um raio especificado (em km) a partir das coordenadas informadas")
    public ResponseEntity<List<PontoColeta>> buscarProximos(
            @Parameter(description = "Latitude do ponto de referência", example = "-16.3281")
            @RequestParam double lat,
            @Parameter(description = "Longitude do ponto de referência", example = "-48.9530")
            @RequestParam double lng,
            @Parameter(description = "Raio de busca em quilômetros", example = "5")
            @RequestParam(defaultValue = "10") double raio) {
        return ResponseEntity.ok(pontoColetaService.buscarProximos(lat, lng, raio));
    }

    @GetMapping("/tipos-eletronicos")
    @Operation(summary = "Listar tipos de eletrônicos", description = "Retorna todos os tipos de eletrônicos aceitos para descarte")
    public ResponseEntity<List<TipoEletronico>> listarTipos() {
        return ResponseEntity.ok(tipoEletronicoService.listarTodos());
    }
}
