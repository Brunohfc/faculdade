# ♻️ EcoLeta - Frontend

> Sistema de gerenciamento de pontos de coleta de lixo eletrônico em Anápolis-GO.

Frontend desenvolvido em **Vue 3** com **PrimeVue**, integrado ao backend Spring Boot, com mapa interativo **Leaflet** para visualização geográfica dos pontos de coleta.

---

## 📋 Descrição do Projeto

O **EcoLeta** é uma plataforma que conecta cidadãos a pontos de coleta de lixo eletrônico. Através do sistema, os usuários podem:

- 🔍 **Buscar pontos de coleta** no mapa interativo com filtros por tipo de eletrônico
- 📍 **Visualizar detalhes** de cada ponto (endereço, horário, telefone, tipos aceitos)
- ➕ **Cadastrar novos pontos** de coleta (via área admin)
- 🔧 **Gerenciar itens recicláveis** (CRUD de tipos de eletrônicos - área admin)
- 🗂️ **Gerenciar pontos** existentes (editar/remover - área admin)

---

## 🛠️ Tecnologias Utilizadas

| Tecnologia | Versão | Descrição |
|---|---|---|
| **Vue 3** | 3.5+ | Framework JavaScript com Composition API |
| **PrimeVue** | 4.x | Biblioteca de componentes UI (tema Aura) |
| **Vue Router** | 4.x | Roteamento SPA com guards de autenticação |
| **Axios** | 1.x | Cliente HTTP para chamadas à API |
| **Leaflet** | 1.9 | Mapa interativo (OpenStreetMap) |
| **Vite** | 7.x | Build tool e dev server |

---

## 📁 Estrutura de Pastas

```
ecoleta-frontend/
├── public/                   # Arquivos estáticos
├── src/
│   ├── assets/
│   │   └── main.css          # Estilos globais e paleta de cores
│   ├── components/
│   │   ├── AppNavbar.vue     # Barra de navegação responsiva
│   │   └── AppFooter.vue     # Rodapé
│   ├── composables/
│   │   └── useAuth.js        # Lógica de autenticação (login/logout/estado)
│   ├── router/
│   │   └── index.js          # Rotas + guard de autenticação
│   ├── services/
│   │   └── api.js            # Axios config + endpoints da API
│   ├── views/
│   │   ├── HomeView.vue      # Página inicial (hero + tipos + CTA)
│   │   ├── PontosView.vue    # Lista de pontos + mapa interativo + filtros
│   │   ├── CadastroView.vue  # Formulário de cadastro com mapa
│   │   ├── LoginView.vue     # Login do administrador
│   │   └── admin/
│   │       ├── ItensView.vue        # CRUD de tipos de eletrônicos
│   │       └── AdminPontosView.vue  # Gerenciamento de pontos (tabela)
│   ├── App.vue               # Layout principal (navbar + router-view + footer)
│   └── main.js               # Ponto de entrada (plugins, PrimeVue config)
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

---

## 🚀 Como Rodar

### Pré-requisitos

- **Node.js** 18+ e **npm**
- **Java** 17+ e **Maven** (para o backend)
- **MongoDB** rodando na porta padrão (27017)

### 1. Backend (Spring Boot)

```bash
cd ecoleta-backend

# Certifique-se de que o MongoDB está rodando
# O DataLoader cria automaticamente:
#   - Usuário admin (admin / admin123)
#   - 10 tipos de eletrônicos
#   - 7 pontos de coleta em Anápolis-GO

./mvnw spring-boot:run
# ou
mvn spring-boot:run

# Backend roda em http://localhost:8080
# Swagger UI: http://localhost:8080/swagger-ui.html
```

### 2. Frontend (Vue 3)

```bash
cd ecoleta-frontend

# Instalar dependências
npm install

# Rodar em modo desenvolvimento
npm run dev

# Frontend roda em http://localhost:5173
```

### Variáveis de Ambiente (opcional)

Crie um arquivo `.env` na raiz do frontend:

```env
VITE_API_URL=http://localhost:8080
```

---

## 📄 Páginas e Funcionalidades

### 🏠 Home (`/`)
- Hero section com gradiente verde e call-to-action
- Contadores de pontos e tipos carregados da API
- Seção "Como Funciona" em 3 passos
- Grid de tipos de eletrônicos aceitos
- CTA para encontrar pontos próximos

### 📍 Pontos de Coleta (`/pontos`)
- **Mapa interativo Leaflet** com markers de todos os pontos
- Filtro de busca por nome/endereço
- Filtro MultiSelect por tipo de eletrônico
- Cards detalhados com endereço, horário, telefone e tipos
- Clique no card foca o mapa no ponto correspondente
- Popups interativos nos markers do mapa

### ➕ Cadastrar Ponto (`/cadastro`)
- Formulário completo com validação
- **Mapa interativo** para seleção de coordenadas (clique para posicionar)
- Checkboxes de tipos de eletrônicos carregados da API
- Feedback via Toast (sucesso/erro)
- Requer autenticação admin

### 🔐 Login Admin (`/login`)
- Formulário de login com feedback visual
- Autenticação JWT via API
- Dica de credenciais padrão (admin / admin123)
- Redirecionamento automático após login

### 🔧 Gerenciar Itens (`/admin/itens`)
- Listagem em grid de todos os tipos de eletrônicos
- Formulário inline para adicionar novos tipos
- Botão de remoção com diálogo de confirmação
- Rota protegida (requer login admin)

### 📊 Gerenciar Pontos (`/admin/pontos`)
- DataTable paginada e filtrável com todos os pontos
- Edição via Dialog modal (todos os campos)
- Remoção com confirmação
- Busca global na tabela
- Rota protegida (requer login admin)

---

## 🔌 Endpoints da API Utilizados

### Públicos (sem autenticação)

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| `GET` | `/api/public/pontos` | Listar todos os pontos de coleta ativos |
| `GET` | `/api/public/pontos/{id}` | Detalhes de um ponto específico |
| `GET` | `/api/public/pontos/proximos?lat=&lng=&raio=` | Pontos próximos (Haversine) |
| `GET` | `/api/public/tipos-eletronicos` | Listar tipos de eletrônicos |

### Autenticação

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| `POST` | `/api/auth/login` | Login (retorna token JWT) |

**Body:** `{ "username": "admin", "password": "admin123" }`
**Response:** `{ "token": "...", "username": "admin", "role": "ROLE_ADMIN" }`

### Admin (requer JWT Bearer token)

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| `POST` | `/api/admin/pontos` | Criar ponto de coleta |
| `PUT` | `/api/admin/pontos/{id}` | Atualizar ponto |
| `DELETE` | `/api/admin/pontos/{id}` | Remover ponto |
| `POST` | `/api/admin/tipos-eletronicos` | Adicionar tipo de eletrônico |
| `DELETE` | `/api/admin/tipos-eletronicos/{id}` | Remover tipo |

---

## 🎨 Paleta de Cores

| Cor | Hex | Uso |
|-----|-----|-----|
| 🟢 Verde Escuro | `#2E7D32` | Navbar, títulos, destaques principais |
| 🟢 Verde | `#4CAF50` | Botões primários, ícones, markers |
| 🟢 Verde Claro | `#81C784` | Bordas, badges |
| 🟢 Verde BG | `#E8F5E9` | Backgrounds de cards e seções |
| 🟤 Marrom | `#8D6E63` | Botões secundários, CTA alternativo |
| 🟤 Marrom Claro | `#A1887F` | Hover de secundários |
| 🟤 Marrom BG | `#EFEBE9` | Background da seção de login |
| ⬛ Texto | `#263238` | Texto principal |
| ⬛ Texto Sec. | `#546E7A` | Texto secundário/subtítulos |
| 🔴 Danger | `#E53935` | Botões de remoção/erro |

---

## 🖥️ Descrição das Telas

1. **Home** — Visual impactante com gradiente verde, ícone de globo, estatísticas dinâmicas, seção de passos e grid de tipos aceitos
2. **Pontos de Coleta** — Mapa OpenStreetMap em tela cheia no topo, barra de filtros, cards com borda verde à esquerda e tags coloridas
3. **Cadastro** — Card de formulário centralizado, mapa clicável para selecionar coordenadas, checkboxes de tipos em grid colorido
4. **Login** — Card centralizado sobre fundo gradiente, ícone de cadeado, hint de credenciais
5. **Admin Itens** — Formulário inline no topo, grid de cards com ícone, nome, descrição e botão de remover
6. **Admin Pontos** — DataTable PrimeVue paginada, dialog modal de edição, tags de tipos inline

---

## 📝 Notas

- O backend carrega dados iniciais automaticamente (DataLoader): 7 pontos em Anápolis-GO, 10 tipos de eletrônicos e usuário admin
- A autenticação usa JWT com expiração de 24 horas
- As coordenadas padrão do mapa são centralizadas em Anápolis-GO (-16.3281, -48.9530)
- O frontend é totalmente responsivo (mobile-first)
