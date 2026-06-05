package com.ecoleta.service;

import com.ecoleta.dto.PontoColetaRequest;
import com.ecoleta.model.PontoColeta;
import com.ecoleta.repository.PontoColetaRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class PontoColetaService {

    @Autowired
    private PontoColetaRepository pontoColetaRepository;

    /**
     * Lista todos os pontos de coleta ativos.
     */
    public List<PontoColeta> listarTodos() {
        return pontoColetaRepository.findByAtivoTrue();
    }

    /**
     * Busca um ponto de coleta por ID.
     */
    public Optional<PontoColeta> buscarPorId(String id) {
        return pontoColetaRepository.findById(id);
    }

    /**
     * Busca pontos de coleta próximos usando a fórmula de Haversine.
     *
     * @param lat  Latitude do ponto de referência
     * @param lng  Longitude do ponto de referência
     * @param raio Raio de busca em quilômetros
     * @return Lista de pontos dentro do raio especificado
     */
    public List<PontoColeta> buscarProximos(double lat, double lng, double raio) {
        List<PontoColeta> todos = pontoColetaRepository.findByAtivoTrue();

        return todos.stream()
                .filter(ponto -> calcularDistancia(lat, lng, ponto.getLatitude(), ponto.getLongitude()) <= raio)
                .sorted((p1, p2) -> {
                    double d1 = calcularDistancia(lat, lng, p1.getLatitude(), p1.getLongitude());
                    double d2 = calcularDistancia(lat, lng, p2.getLatitude(), p2.getLongitude());
                    return Double.compare(d1, d2);
                })
                .collect(Collectors.toList());
    }

    /**
     * Cria um novo ponto de coleta.
     */
    public PontoColeta criar(PontoColetaRequest request) {
        PontoColeta ponto = new PontoColeta();
        ponto.setNome(request.getNome());
        ponto.setEndereco(request.getEndereco());
        ponto.setLatitude(request.getLatitude());
        ponto.setLongitude(request.getLongitude());
        ponto.setTiposAceitos(request.getTiposAceitos());
        ponto.setHorarioFuncionamento(request.getHorarioFuncionamento());
        ponto.setTelefone(request.getTelefone());
        ponto.setAtivo(true);
        return pontoColetaRepository.save(ponto);
    }

    /**
     * Atualiza um ponto de coleta existente.
     */
    public Optional<PontoColeta> atualizar(String id, PontoColetaRequest request) {
        return pontoColetaRepository.findById(id).map(ponto -> {
            ponto.setNome(request.getNome());
            ponto.setEndereco(request.getEndereco());
            ponto.setLatitude(request.getLatitude());
            ponto.setLongitude(request.getLongitude());
            ponto.setTiposAceitos(request.getTiposAceitos());
            ponto.setHorarioFuncionamento(request.getHorarioFuncionamento());
            ponto.setTelefone(request.getTelefone());
            return pontoColetaRepository.save(ponto);
        });
    }

    /**
     * Remove (desativa) um ponto de coleta.
     */
    public boolean remover(String id) {
        return pontoColetaRepository.findById(id).map(ponto -> {
            ponto.setAtivo(false);
            pontoColetaRepository.save(ponto);
            return true;
        }).orElse(false);
    }

    /**
     * Calcula a distância entre dois pontos geográficos usando a fórmula de Haversine.
     *
     * @return Distância em quilômetros
     */
    private double calcularDistancia(double lat1, double lon1, double lat2, double lon2) {
        final double R = 6371; // Raio da Terra em km

        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);

        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(dLon / 2) * Math.sin(dLon / 2);

        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

        return R * c;
    }
}
