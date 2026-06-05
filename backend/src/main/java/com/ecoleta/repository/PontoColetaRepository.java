package com.ecoleta.repository;

import com.ecoleta.model.PontoColeta;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PontoColetaRepository extends MongoRepository<PontoColeta, String> {

    List<PontoColeta> findByAtivoTrue();

    List<PontoColeta> findByTiposAceitosContaining(String tipo);
}
