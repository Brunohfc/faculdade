package com.ecoleta.repository;

import com.ecoleta.model.TipoEletronico;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface TipoEletronicoRepository extends MongoRepository<TipoEletronico, String> {

    Optional<TipoEletronico> findByNome(String nome);

    boolean existsByNome(String nome);
}
