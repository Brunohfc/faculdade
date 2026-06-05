# ♻️ EcoLeta Backend - Sistema de Coleta de Lixo Eletrônico

> **Projeto Acadêmico** — Aplicativo para coleta de lixo eletrônico e mapeamento de locais para descarte em Anápolis-GO.
> Alinhado à **ODS 11 — Cidades e Comunidades Sustentáveis**.

---

### 📋 Sobre o Projeto

O **EcoLeta** é um sistema que facilita a localização de pontos de coleta de lixo eletrônico na cidade de Anápolis-GO. O backend fornece uma API REST que permite:

- **Usuários (sem login)**: Consultar pontos de coleta, buscar pontos próximos por geolocalização e ver tipos de eletrônicos aceitos.
- **Administradores (com login JWT)**: Gerenciar pontos de coleta (CRUD completo) e tipos de eletrônicos aceitos.

### 🛠️ Tecnologias Utilizadas

| Tecnologia | Versão | Descrição |
|---|---|---|
| **Java** | 17 | Linguagem de programação |
| **Spring Boot** | 3.2.5 | Framework principal |
| **Spring Security** | 6.x | Autenticação e autorização |
| **Spring Data MongoDB** | 3.2.x | Persistência de dados |
| **MongoDB** | 6.x+ | Banco de dados NoSQL |
| **JWT (jjwt)** | 0.12.5 | Tokens de autenticação |
| **Swagger/OpenAPI** | 2.5.0 | Documentação da API |
| **Lombok** | — | Redução de boilerplate |
| **Maven** | 3.9+ | Gerenciamento de dependências |

---

### 🚀 Como Executar o Projeto

#### Pré-requisitos

1. **Java 17** ou superior instalado
2. **Maven** 3.9+ instalado
3. **MongoDB** rodando localmente na porta 27017

#### Instalando o MongoDB (Ubuntu/Debian)

```bash
# Importar chave pública
wget -qO - https://www.mongodb.org/static/pgp/server-7.0.asc | sudo apt-key add -

# Adicionar repositório
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/7.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list

# Instalar
sudo apt update && sudo apt install -y mongodb-org

# Iniciar serviço
sudo systemctl start mongod
sudo systemctl enable mongod
```

#### Executando a aplicação

```bash
# 1. Clonar o repositório
git clone <url-do-repositorio>
cd ecoleta-backend

# 2. Compilar o projeto
mvn clean install -DskipTests

# 3. Executar
mvn spring-boot:run
```

A aplicação estará disponível em: **http://localhost:8080**

#### Executando com Docker (alternativa)

```bash
# Subir MongoDB com Docker
docker run -d --name mongo-ecoleta -p 27017:27017 mongo:7

# Executar aplicação
mvn spring-boot:run
```

---

### ⚙️ Variáveis de Ambiente

| Variável | Padrão | Descrição |
|---|---|---|
| `MONGODB_URI` | `mongodb://localhost:27017/ecoleta` | URI de conexão com MongoDB |
| `SERVER_PORT` | `8080` | Porta do servidor |
| `JWT_SECRET` | `ecoleta-secret-key-...` | Chave secreta para geração de tokens JWT |
| `JWT_EXPIRATION` | `86400000` (24h) | Tempo de expiração do token JWT (ms) |
| `CORS_ORIGINS` | `http://localhost:3000,...` | Origens permitidas para CORS |

**Exemplo de configuração:**

```bash
export MONGODB_URI=mongodb://localhost:27017/ecoleta
export JWT_SECRET=minha-chave-secreta-muito-segura-2024
export CORS_ORIGINS=http://localhost:3000,http://meusite.com
mvn spring-boot:run
```

---

### 📡 Endpoints da API

#### 🔓 Endpoints Públicos (SEM autenticação)

##### Listar todos os pontos de coleta
```http
GET /api/public/pontos
```
**Resposta (200):**
```json
[
  {
    "id": "664a1b2c...",
    "nome": "Prefeitura Municipal de Anápolis - Ponto de Coleta",
    "endereco": "Praça Bom Jesus, 62 - Centro, Anápolis - GO",
    "latitude": -16.3281,
    "longitude": -48.9530,
    "tiposAceitos": ["CELULAR", "COMPUTADOR", "TABLET", "PILHAS", "BATERIAS"],
    "horarioFuncionamento": "Seg-Sex: 08:00-17:00",
    "telefone": "(62) 3902-2000",
    "ativo": true
  }
]
```

##### Buscar ponto por ID
```http
GET /api/public/pontos/{id}
```

##### Buscar pontos próximos (geolocalização)
```http
GET /api/public/pontos/proximos?lat=-16.3281&lng=-48.9530&raio=5
```
**Parâmetros:**
- `lat` — Latitude (obrigatório)
- `lng` — Longitude (obrigatório)
- `raio` — Raio de busca em km (padrão: 10)

##### Listar tipos de eletrônicos
```http
GET /api/public/tipos-eletronicos
```

---

#### 🔐 Autenticação

##### Login (obter token JWT)
```http
POST /api/auth/login
Content-Type: application/json

{
  "username": "admin",
  "password": "admin123"
}
```
**Resposta (200):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiJ9...",
  "type": "Bearer",
  "username": "admin",
  "role": "ROLE_ADMIN"
}
```

---

#### 🔒 Endpoints Admin (COM autenticação JWT)

> Inclua o header `Authorization: Bearer <token>` em todas as requisições.

##### Criar ponto de coleta
```http
POST /api/admin/pontos
Authorization: Bearer <token>
Content-Type: application/json

{
  "nome": "Novo Ponto de Coleta",
  "endereco": "Rua Exemplo, 123 - Bairro, Anápolis - GO",
  "latitude": -16.3300,
  "longitude": -48.9550,
  "tiposAceitos": ["CELULAR", "PILHAS", "BATERIAS"],
  "horarioFuncionamento": "Seg-Sex: 08:00-17:00",
  "telefone": "(62) 3333-4444"
}
```

##### Atualizar ponto de coleta
```http
PUT /api/admin/pontos/{id}
Authorization: Bearer <token>
Content-Type: application/json

{
  "nome": "Ponto Atualizado",
  "endereco": "Rua Nova, 456 - Centro, Anápolis - GO",
  "latitude": -16.3290,
  "longitude": -48.9540,
  "tiposAceitos": ["CELULAR", "COMPUTADOR", "PILHAS"],
  "horarioFuncionamento": "Seg-Sáb: 08:00-18:00",
  "telefone": "(62) 3333-5555"
}
```

##### Remover ponto de coleta
```http
DELETE /api/admin/pontos/{id}
Authorization: Bearer <token>
```

##### Adicionar tipo de eletrônico
```http
POST /api/admin/tipos-eletronicos
Authorization: Bearer <token>
Content-Type: application/json

{
  "nome": "DRONE",
  "descricao": "Drones e componentes eletrônicos",
  "icone": "flight"
}
```

##### Remover tipo de eletrônico
```http
DELETE /api/admin/tipos-eletronicos/{id}
Authorization: Bearer <token>
```

---

### 📖 Documentação Swagger

Após iniciar a aplicação, acesse:

🔗 **http://localhost:8080/swagger-ui.html**

A interface do Swagger permite testar todos os endpoints diretamente no navegador. Para endpoints protegidos:
1. Execute o login via `/api/auth/login`
2. Copie o token retornado
3. Clique em **"Authorize"** no topo da página
4. Cole o token no formato: `Bearer <seu-token>`

---

### 🗺️ Integração com Google Maps API

#### Como obter a API Key do Google Maps

1. Acesse o [Google Cloud Console](https://console.cloud.google.com/)
2. Crie um novo projeto ou selecione um existente
3. Vá em **APIs & Services > Library**
4. Ative as seguintes APIs:
   - **Maps JavaScript API** (para exibir o mapa)
   - **Geocoding API** (para converter endereços em coordenadas)
   - **Places API** (para busca de locais)
5. Vá em **APIs & Services > Credentials**
6. Clique em **Create Credentials > API Key**
7. Copie a chave gerada
8. **Importante**: Restrinja a chave por domínio/IP em produção

#### Exemplo de integração no Frontend

```html
<!-- Carregar Google Maps API -->
<script src="https://maps.googleapis.com/maps/api/js?key=SUA_API_KEY&callback=initMap" async defer></script>

<script>
function initMap() {
  // Centro em Anápolis-GO
  const anapolis = { lat: -16.3281, lng: -48.9530 };

  const map = new google.maps.Map(document.getElementById("map"), {
    zoom: 13,
    center: anapolis,
  });

  // Buscar pontos de coleta da API
  fetch('http://localhost:8080/api/public/pontos')
    .then(response => response.json())
    .then(pontos => {
      pontos.forEach(ponto => {
        new google.maps.Marker({
          position: { lat: ponto.latitude, lng: ponto.longitude },
          map: map,
          title: ponto.nome,
        });
      });
    });
}
</script>
```

#### Usando geolocalização do navegador para buscar pontos próximos

```javascript
if (navigator.geolocation) {
  navigator.geolocation.getCurrentPosition(position => {
    const lat = position.coords.latitude;
    const lng = position.coords.longitude;

    fetch(`http://localhost:8080/api/public/pontos/proximos?lat=${lat}&lng=${lng}&raio=5`)
      .then(response => response.json())
      .then(pontos => {
        console.log('Pontos próximos:', pontos);
        // Exibir no mapa...
      });
  });
}
```

---

### 🔄 Como Substituir Mock Data por Dados Reais

O sistema carrega dados de exemplo automaticamente na primeira execução. Para usar dados reais:

#### Opção 1: Via API (recomendado)

1. Faça login como admin:
```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "admin123"}'
```

2. Use o token para cadastrar pontos reais:
```bash
curl -X POST http://localhost:8080/api/admin/pontos \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer SEU_TOKEN" \
  -d '{
    "nome": "Ponto Real de Coleta",
    "endereco": "Endereço real...",
    "latitude": -16.3300,
    "longitude": -48.9550,
    "tiposAceitos": ["CELULAR", "COMPUTADOR"],
    "horarioFuncionamento": "Seg-Sex: 08:00-17:00",
    "telefone": "(62) 3333-4444"
  }'
```

#### Opção 2: Via MongoDB diretamente

```bash
# Conectar ao MongoDB
mongosh ecoleta

# Limpar dados mock
db.pontos_coleta.deleteMany({})

# Inserir dados reais
db.pontos_coleta.insertMany([
  {
    nome: "Nome do Ponto Real",
    endereco: "Endereço completo",
    latitude: -16.3300,
    longitude: -48.9550,
    tiposAceitos: ["CELULAR", "COMPUTADOR"],
    horarioFuncionamento: "Seg-Sex: 08:00-17:00",
    telefone: "(62) 3333-4444",
    ativo: true
  }
  // ... mais pontos
])
```

#### Opção 3: Importar JSON

Crie um arquivo `dados-reais.json` e importe:

```bash
mongoimport --db ecoleta --collection pontos_coleta --file dados-reais.json --jsonArray
```

#### Dica: Obtendo coordenadas reais

Para obter latitude/longitude de endereços reais:
1. Acesse [Google Maps](https://maps.google.com)
2. Clique com botão direito no local desejado
3. As coordenadas aparecerão no topo do menu de contexto
4. Clique para copiar

---

### 📁 Estrutura do Projeto

```
ecoleta-backend/
├── pom.xml                              # Dependências Maven
├── README.md                            # Este arquivo
├── src/
│   ├── main/
│   │   ├── java/com/ecoleta/
│   │   │   ├── EcoletaApplication.java  # Classe principal
│   │   │   ├── config/
│   │   │   │   ├── CorsConfig.java      # Configuração de CORS
│   │   │   │   ├── DataLoader.java      # Dados iniciais (mock)
│   │   │   │   ├── GlobalExceptionHandler.java
│   │   │   │   ├── OpenApiConfig.java   # Swagger/OpenAPI
│   │   │   │   └── SecurityConfig.java  # Spring Security
│   │   │   ├── controller/
│   │   │   │   ├── AdminController.java # Endpoints admin (JWT)
│   │   │   │   ├── AuthController.java  # Login/autenticação
│   │   │   │   └── PublicController.java # Endpoints públicos
│   │   │   ├── dto/
│   │   │   │   ├── LoginRequest.java
│   │   │   │   ├── LoginResponse.java
│   │   │   │   ├── PontoColetaRequest.java
│   │   │   │   └── TipoEletronicoRequest.java
│   │   │   ├── model/
│   │   │   │   ├── PontoColeta.java     # Entidade ponto de coleta
│   │   │   │   ├── TipoEletronico.java  # Entidade tipo eletrônico
│   │   │   │   └── Usuario.java         # Entidade usuário
│   │   │   ├── repository/
│   │   │   │   ├── PontoColetaRepository.java
│   │   │   │   ├── TipoEletronicoRepository.java
│   │   │   │   └── UsuarioRepository.java
│   │   │   ├── security/
│   │   │   │   ├── JwtAuthenticationFilter.java
│   │   │   │   └── JwtUtil.java         # Utilitário JWT
│   │   │   └── service/
│   │   │       ├── CustomUserDetailsService.java
│   │   │       ├── PontoColetaService.java
│   │   │       └── TipoEletronicoService.java
│   │   └── resources/
│   │       └── application.properties   # Configurações
│   └── test/
│       └── java/com/ecoleta/
│           └── EcoletaApplicationTests.java
```

---

### 👤 Credenciais Padrão

| Campo | Valor |
|---|---|
| **Username** | `admin` |
| **Password** | `admin123` |

---

## Build da imagem e parâmetros
```bash
# build
docker build -t ecoleta-backend .

#run
docker run -p 8080:8080 \
  -e AWS_REGION=us-east-1 \
  -e AWS_ACCESS_KEY_ID=xxxx
  -e AWS_SECRET_ACCESS_KEY=xxx
  -e JAVA_OPTS="-Xms256m -Xmx512m" \
  ecoleta-backend

#or
docker run -p 8080:8080 \
  --env-file .env
  -e JAVA_OPTS="-Xms256m -Xmx512m" \
  ecoleta-backend

```

---
### 📜 Licença

Este projeto é de uso acadêmico, desenvolvido como trabalho de faculdade.

---

### 🤝 Contribuidores

- Equipe EcoLeta — Projeto de Faculdade
- ODS 11 — Cidades e Comunidades Sustentáveis 🌍
