package com.ecoleta.config;

import com.ecoleta.model.PontoColeta;
import com.ecoleta.model.TipoEletronico;
import com.ecoleta.model.Usuario;
import com.ecoleta.repository.PontoColetaRepository;
import com.ecoleta.repository.TipoEletronicoRepository;
import com.ecoleta.repository.UsuarioRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.Arrays;
import java.util.List;

/**
 * Carrega dados iniciais (mock data) no MongoDB ao iniciar a aplicação.
 * Inclui: usuário admin, tipos de eletrônicos e pontos de coleta em Anápolis-GO.
 */
@Component
public class DataLoader implements CommandLineRunner {

    private static final Logger logger = LoggerFactory.getLogger(DataLoader.class);

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private TipoEletronicoRepository tipoEletronicoRepository;

    @Autowired
    private PontoColetaRepository pontoColetaRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        carregarUsuarioAdmin();
        carregarTiposEletronicos();
        carregarPontosColeta();
        logger.info("✅ Dados iniciais carregados com sucesso!");
    }

    private void carregarUsuarioAdmin() {
        if (!usuarioRepository.existsByUsername("admin")) {
            Usuario admin = new Usuario();
            admin.setUsername("admin");
            admin.setPassword(passwordEncoder.encode("admin123"));
            admin.setRole("ROLE_ADMIN");
            usuarioRepository.save(admin);
            logger.info("👤 Usuário admin criado (username: admin, password: admin123)");
        } else {
            logger.info("👤 Usuário admin já existe");
        }
    }

    private void carregarTiposEletronicos() {
        if (tipoEletronicoRepository.count() == 0) {
            List<TipoEletronico> tipos = Arrays.asList(
                new TipoEletronico(null, "CELULAR", "Celulares e smartphones", "smartphone"),
                new TipoEletronico(null, "COMPUTADOR", "Computadores desktop e notebooks", "computer"),
                new TipoEletronico(null, "TABLET", "Tablets e e-readers", "tablet"),
                new TipoEletronico(null, "PILHAS", "Pilhas comuns e alcalinas", "battery_full"),
                new TipoEletronico(null, "BATERIAS", "Baterias de lítio, chumbo e automotivas", "battery_charging_full"),
                new TipoEletronico(null, "TELEVISOR", "TVs de tubo, LCD, LED e plasma", "tv"),
                new TipoEletronico(null, "IMPRESSORA", "Impressoras e cartuchos de tinta/toner", "print"),
                new TipoEletronico(null, "ELETRODOMESTICO", "Pequenos eletrodomésticos (liquidificador, torradeira, etc.)", "kitchen"),
                new TipoEletronico(null, "MONITOR", "Monitores de computador", "desktop_windows"),
                new TipoEletronico(null, "LAMPADA", "Lâmpadas fluorescentes e LED", "lightbulb")
            );
            tipoEletronicoRepository.saveAll(tipos);
            logger.info("📱 {} tipos de eletrônicos carregados", tipos.size());
        } else {
            logger.info("📱 Tipos de eletrônicos já existem no banco");
        }
    }

    private void carregarPontosColeta() {
        if (pontoColetaRepository.count() == 0) {
            List<PontoColeta> pontos = Arrays.asList(
                criarPonto(
                    "Prefeitura Municipal de Anápolis - Ponto de Coleta",
                    "Praça Bom Jesus, 62 - Centro, Anápolis - GO, 75023-050",
                    -16.3281, -48.9530,
                    Arrays.asList("CELULAR", "COMPUTADOR", "TABLET", "PILHAS", "BATERIAS"),
                    "Seg-Sex: 08:00-17:00",
                    "(62) 3902-2000"
                ),
                criarPonto(
                    "CMTT Anápolis - Ponto Verde",
                    "Av. Brasil Sul, 200 - Centro, Anápolis - GO, 75060-130",
                    -16.3350, -48.9510,
                    Arrays.asList("CELULAR", "PILHAS", "BATERIAS", "LAMPADA"),
                    "Seg-Sex: 08:00-18:00, Sáb: 08:00-12:00",
                    "(62) 3902-1700"
                ),
                criarPonto(
                    "Anápolis Shopping - Ecoponto",
                    "Av. Brasil Norte, 502 - Cidade Jardim, Anápolis - GO, 75080-730",
                    -16.3180, -48.9590,
                    Arrays.asList("CELULAR", "TABLET", "PILHAS", "BATERIAS", "LAMPADA"),
                    "Seg-Sáb: 10:00-22:00, Dom: 14:00-20:00",
                    "(62) 3098-1700"
                ),
                criarPonto(
                    "Supermercado Bretas - Ponto de Coleta Eletrônico",
                    "Av. Fernando Costa, 49 - Jundiaí, Anápolis - GO, 75113-640",
                    -16.3236, -48.9617,
                    Arrays.asList("CELULAR", "PILHAS", "BATERIAS"),
                    "Seg-Sáb: 07:00-22:00, Dom: 08:00-20:00",
                    "(62) 3310-5000"
                ),
                criarPonto(
                    "UniEVANGÉLICA - Centro Universitário",
                    "Av. Universitária, Km 3,5 - Cidade Universitária, Anápolis - GO, 75083-515",
                    -16.3606, -48.9428,
                    Arrays.asList("CELULAR", "COMPUTADOR", "TABLET", "MONITOR", "IMPRESSORA", "PILHAS", "BATERIAS"),
                    "Seg-Sex: 07:00-22:00, Sáb: 07:00-12:00",
                    "(62) 3310-6600"
                ),
                criarPonto(
                    "Cooperativa de Reciclagem de Anápolis - COOPREC",
                    "Rua 7, Quadra 12, Lote 5 - DAIA, Anápolis - GO, 75132-005",
                    -16.3892, -48.9256,
                    Arrays.asList("CELULAR", "COMPUTADOR", "TABLET", "TELEVISOR", "MONITOR", "IMPRESSORA", "ELETRODOMESTICO", "PILHAS", "BATERIAS", "LAMPADA"),
                    "Seg-Sex: 07:00-17:00",
                    "(62) 3318-2200"
                ),
                criarPonto(
                    "Kaizen Informática - Descarte Responsável",
                    "Rua Manoel D'Abadia, 161 - Centro, Anápolis - GO, 75024-010",
                    -16.3268, -48.9547,
                    Arrays.asList("CELULAR", "COMPUTADOR", "TABLET", "MONITOR", "IMPRESSORA"),
                    "Seg-Sex: 08:00-18:00, Sáb: 08:00-13:00",
                    "(62) 3321-4500"
                )
            );
            pontoColetaRepository.saveAll(pontos);
            logger.info("📍 {} pontos de coleta carregados em Anápolis-GO", pontos.size());
        } else {
            logger.info("📍 Pontos de coleta já existem no banco");
        }
    }

    private PontoColeta criarPonto(String nome, String endereco, double lat, double lng,
                                    List<String> tiposAceitos, String horario, String telefone) {
        PontoColeta ponto = new PontoColeta();
        ponto.setNome(nome);
        ponto.setEndereco(endereco);
        ponto.setLatitude(lat);
        ponto.setLongitude(lng);
        ponto.setTiposAceitos(tiposAceitos);
        ponto.setHorarioFuncionamento(horario);
        ponto.setTelefone(telefone);
        ponto.setAtivo(true);
        return ponto;
    }
}
