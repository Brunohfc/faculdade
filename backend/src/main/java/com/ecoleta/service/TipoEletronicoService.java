package com.ecoleta.service;

import com.ecoleta.dto.TipoEletronicoRequest;
import com.ecoleta.model.TipoEletronico;
import com.ecoleta.repository.TipoEletronicoRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class TipoEletronicoService {

    @Autowired
    private TipoEletronicoRepository tipoEletronicoRepository;

    public List<TipoEletronico> listarTodos() {
        return tipoEletronicoRepository.findAll();
    }

    public Optional<TipoEletronico> buscarPorId(String id) {
        return tipoEletronicoRepository.findById(id);
    }

    public TipoEletronico criar(TipoEletronicoRequest request) {
        if (tipoEletronicoRepository.existsByNome(request.getNome().toUpperCase())) {
            throw new RuntimeException("Tipo eletrônico já existe: " + request.getNome());
        }
        TipoEletronico tipo = new TipoEletronico();
        tipo.setNome(request.getNome().toUpperCase());
        tipo.setDescricao(request.getDescricao());
        tipo.setIcone(request.getIcone());
        return tipoEletronicoRepository.save(tipo);
    }

    public boolean remover(String id) {
        if (tipoEletronicoRepository.existsById(id)) {
            tipoEletronicoRepository.deleteById(id);
            return true;
        }
        return false;
    }
}
