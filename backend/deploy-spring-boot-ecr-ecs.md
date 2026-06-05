# 🚀 Deploy do Backend Spring Boot com ECR + ECS + Parameter Store

> **Guia completo e profissional para deploy de aplicações Spring Boot na AWS utilizando contêineres Docker, ECR, ECS Fargate e Parameter Store.**

---

## 📋 Sumário

1. [Visão Geral da Arquitetura](#-visão-geral-da-arquitetura)
2. [Pré-requisitos](#-pré-requisitos)
3. [Passo a Passo](#-passo-a-passo)
   - [1. Ajustar o `application.properties`](#1-ajustar-o-applicationproperties)
   - [2. Criar o Dockerfile](#2-criar-o-dockerfile)
   - [3. Criar o `.dockerignore`](#3-criar-o-dockerignore)
   - [4. Testar Localmente com Docker](#4-testar-localmente-com-docker)
   - [5. Criar Repositório no ECR](#5-criar-repositório-no-ecr)
   - [6. Fazer Login no ECR](#6-fazer-login-no-ecr)
   - [7. Buildar, Taguear e Enviar Imagem para o ECR](#7-buildar-taguear-e-enviar-imagem-para-o-ecr)
   - [8. Criar Parâmetros no Parameter Store](#8-criar-parâmetros-no-parameter-store)
   - [9. Criar IAM Role para ECS Acessar o Parameter Store](#9-criar-iam-role-para-ecs-acessar-o-parameter-store)
   - [10. Criar a `ecsTaskExecutionRole`](#10-criar-a-ecstaskexecutionrole)
   - [11. Criar Cluster ECS](#11-criar-cluster-ecs)
   - [12. Criar Task Definition](#12-criar-task-definition)
   - [13. Configurar Variáveis e Secrets na Task Definition](#13-configurar-variáveis-e-secrets-na-task-definition)
   - [14. Configurar Logs no CloudWatch](#14-configurar-logs-no-cloudwatch)
   - [15. Criar Security Group para o ECS](#15-criar-security-group-para-o-ecs)
   - [16. Criar ECS Service](#16-criar-ecs-service)
   - [17. Testar o Deploy](#17-testar-o-deploy)
   - [18. Troubleshooting: Se a Task Parar](#18-troubleshooting-se-a-task-parar)
   - [19. Configurar Domínio](#19-configurar-domínio)
   - [20. Criar Load Balancer para ECS](#20-criar-load-balancer-para-ecs)
   - [21. Ajustar ECS Service com Load Balancer](#21-ajustar-ecs-service-com-load-balancer)
   - [22. Apontar Domínio para o Load Balancer](#22-apontar-domínio-para-o-load-balancer)
   - [23. HTTPS com ACM](#23-https-com-acm)
   - [24. Cuidados para Manter Barato](#24-cuidados-para-manter-barato)
   - [25. Pipeline Manual de Atualização](#25-pipeline-manual-de-atualização)
   - [26. Versão com Tags Melhores](#26-versão-com-tags-melhores)
   - [27. Checklist Final](#27-checklist-final)
4. [Sugestão de Arquitetura para Apresentar](#-sugestão-de-arquitetura-para-apresentar)
5. [Recomendação Prática](#-recomendação-prática)

---

## 🏗️ Visão Geral da Arquitetura

A arquitetura proposta é profissional, adequada para trabalhos acadêmicos e pode ser mantida com **baixo custo** utilizando **ECS Fargate** com pouca CPU/memória ou **ECS em EC2 Free Tier**.

### Componentes Utilizados

| Componente | Finalidade |
|---|---|
| **ECR** | Armazenar a imagem Docker |
| **IAM Role** | Permitir que o backend leia credenciais no SSM Parameter Store |
| **ECS** | Rodar o contêiner vindo do ECR |

### Diagrama da Arquitetura

```
┌─────────────────────────────────────────────────────────┐
│                     DOCKER LOCAL                         │
│                         │                               │
│                         ▼                               │
│              Imagem enviada para ECR                    │
│                         │                               │
│                         ▼                               │
│                 ECS Task Definition                     │
│                         │                               │
│                         ▼                               │
│                    ECS Service                          │
│                         │                               │
│                         ▼                               │
│              Container Spring Boot                      │
│                         │                               │
│                         ▼                               │
│                  Parameter Store                        │
│                         │                               │
│                         ▼                               │
│                   Banco de Dados                        │
└─────────────────────────────────────────────────────────┘
```

---

## 📦 Pré-requisitos

Antes de começar, certifique-se de ter:

- [x] **AWS CLI** instalada e configurada
- [x] **Docker** instalado e rodando
- [x] **Java 17+** e **Maven** instalados localmente
- [x] Projeto **Spring Boot** funcional
- [x] Conta **AWS** ativa
- [x] Banco de dados externo acessível (Neon, Supabase, Aiven, etc.)

---

## 🧭 Passo a Passo

### 1. Ajustar o `application.properties`

Seu backend precisa ler as credenciais do banco via **variáveis de ambiente**. Isso é essencial porque o ECS consegue injetar valores vindos do **Parameter Store** como variáveis no contêiner.

No arquivo `src/main/resources/application.properties`, configure:

```properties
server.port=${SERVER_PORT:8080}
spring.datasource.url=${DB_URL}
spring.datasource.username=${DB_USERNAME}
spring.datasource.password=${DB_PASSWORD}
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
jwt.secret=${JWT_SECRET}
```

#### Exemplo completo para PostgreSQL

```properties
server.port=${SERVER_PORT:8080}
spring.datasource.url=${DB_URL}
spring.datasource.username=${DB_USERNAME}
spring.datasource.password=${DB_PASSWORD}
spring.datasource.driver-class-name=org.postgresql.Driver
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.database-platform=org.hibernate.dialect.PostgreSQLDialect
jwt.secret=${JWT_SECRET}
```

---

### 2. Criar o Dockerfile

Na raiz do projeto (onde está o `pom.xml`), crie um arquivo chamado **`Dockerfile`**:

```dockerfile
FROM maven:3.9.9-eclipse-temurin-17 AS build
WORKDIR /app
COPY pom.xml .
COPY src ./src
RUN mvn clean package -DskipTests

FROM eclipse-temurin:17-jre
WORKDIR /app
COPY --from=build /app/target/*.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
```

> 💡 **Explicação:** Este Dockerfile utiliza **multi-stage build** — primeiro compila com Maven e depois cria uma imagem final enxuta apenas com o JRE e o `.jar`.

---

### 3. Criar o `.dockerignore`

Na raiz do projeto, crie também um **`.dockerignore`**:

```dockerignore
target
.git
.gitignore
README.md
*.zip
.idea
.vscode
```

> Isso evita enviar arquivos desnecessários para o build da imagem, reduzindo o tamanho e o tempo de build.

---

### 4. Testar Localmente com Docker

Na raiz do projeto, faça o build da imagem:

```bash
docker build -t ecoleta-backend .
```

Depois, teste localmente. Se estiver usando banco externo:

```bash
docker run --rm -p 8080:8080   -e DB_URL="jdbc:postgresql://SEU_HOST:5432/SEU_BANCO"   -e DB_USERNAME="SEU_USUARIO"   -e DB_PASSWORD="SUA_SENHA"   -e JWT_SECRET="minha-chave-super-secreta"   ecoleta-backend
```

Acesse:

- 🌐 **API:** [http://localhost:8080](http://localhost:8080)
- 📚 **Swagger (se disponível):** [http://localhost:8080/swagger-ui/index.html](http://localhost:8080/swagger-ui/index.html)

---

### 5. Criar Repositório no ECR

Configure sua região AWS (exemplo com `us-east-1`):

```bash
aws configure
```

Informe:

- `AWS Access Key ID`
- `AWS Secret Access Key`
- `Default region name: us-east-1`
- `Default output format: json`

Crie o repositório:

```bash
aws ecr create-repository   --repository-name ecoleta-backend   --region us-east-1
```

A resposta será algo como:

```json
{
  "repository": {
    "repositoryUri": "123456789012.dkr.ecr.us-east-1.amazonaws.com/ecoleta-backend"
  }
}
```

> 📌 **Guarde o `repositoryUri`!** Ele será usado em todos os próximos passos.

---

### 6. Fazer Login no ECR

Substitua `123456789012` pelo ID da sua conta AWS:

```bash
aws ecr get-login-password --region us-east-1 |   docker login --username AWS --password-stdin   123456789012.dkr.ecr.us-east-1.amazonaws.com
```

✅ Se der certo, aparecerá: **`Login Succeeded`**

---

### 7. Buildar, Taguear e Enviar Imagem para o ECR

```bash
# Build local
docker build -t ecoleta-backend .

# Tag para o ECR
docker tag ecoleta-backend:latest   123456789012.dkr.ecr.us-east-1.amazonaws.com/ecoleta-backend:latest

# Push
docker push   123456789012.dkr.ecr.us-east-1.amazonaws.com/ecoleta-backend:latest
```

🎉 Agora sua imagem está no ECR!

---

### 8. Criar Parâmetros no Parameter Store

No **AWS Console**: `Systems Manager > Parameter Store > Create parameter`

Crie estes parâmetros como **`SecureString`**:

| Parâmetro | Tipo | Descrição |
|---|---|---|
| `/ecoleta/prod/db-url` | SecureString | URL de conexão JDBC |
| `/ecoleta/prod/db-username` | SecureString | Usuário do banco |
| `/ecoleta/prod/db-password` | SecureString | Senha do banco |
| `/ecoleta/prod/jwt-secret` | SecureString | Chave secreta JWT |

#### Exemplo via CLI

```bash
aws ssm put-parameter   --name "/ecoleta/prod/db-url"   --value "jdbc:postgresql://seu-host:5432/ecoleta"   --type "SecureString"   --region us-east-1

aws ssm put-parameter   --name "/ecoleta/prod/db-username"   --value "usuario_do_banco"   --type "SecureString"   --region us-east-1

aws ssm put-parameter   --name "/ecoleta/prod/db-password"   --value "senha_do_banco"   --type "SecureString"   --region us-east-1

aws ssm put-parameter   --name "/ecoleta/prod/jwt-secret"   --value "uma-chave-jwt-bem-grande-e-secreta"   --type "SecureString"   --region us-east-1
```

---

### 9. Criar IAM Role para ECS Acessar o Parameter Store

No ECS, normalmente você trabalha com **duas roles**:

| Role | Finalidade |
|---|---|
| **`ecsTaskExecutionRole`** | Baixar imagem do ECR, enviar logs para CloudWatch, buscar secrets no Parameter Store |
| **`ecsTaskRole`** | Usada pela aplicação dentro do contêiner (se ela chamar APIs AWS diretamente) |

> ⚠️ No seu caso, como os secrets serão injetados pelo próprio ECS na Task Definition, a permissão de SSM precisa estar na **Task Execution Role**.

---

### 10. Criar a `ecsTaskExecutionRole`

#### Passo 1 — Criar a Role

No **AWS Console**: `IAM > Roles > Create Role`

- **Trusted entity:** `AWS service > Elastic Container Service > Elastic Container Service Task`
- Adicione a policy gerenciada: **`AmazonECSTaskExecutionRolePolicy`**
- Nome: **`ecsTaskExecutionRole`**

#### Passo 2 — Adicionar Policy para o Parameter Store

`IAM > Policies > Create Policy > JSON`:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "ReadEcoletaParameters",
      "Effect": "Allow",
      "Action": [
        "ssm:GetParameters",
        "ssm:GetParameter",
        "ssm:GetParametersByPath"
      ],
      "Resource": [
        "arn:aws:ssm:us-east-1:123456789012:parameter/ecoleta/prod/*"
      ]
    },
    {
      "Sid": "DecryptSSMParameters",
      "Effect": "Allow",
      "Action": [
        "kms:Decrypt"
      ],
      "Resource": "*"
    }
  ]
}
```

> 🔁 Substitua `us-east-1` e `123456789012` pelos dados da sua conta.

- Nome da policy: **`EcoletaReadParameterStorePolicy`**
- Anexe essa policy à role **`ecsTaskExecutionRole`**

---

### 11. Criar Cluster ECS

`ECS > Clusters > Create Cluster`

- Escolha: **AWS Fargate (serverless)**
- Nome: **`ecoleta-cluster`**
- Clique em **Create**

#### 💰 Observação sobre Custo

| Opção | Custo | Complexidade |
|---|---|---|
| **Fargate** | Baixo (sob demanda) | ✅ Simples |
| **ECS sobre EC2** | Potencialmente mais barato (Free Tier) | ❌ Mais trabalhoso |

> 🎓 **Para faculdade, recomendo:** ECS Fargate com **0.25 vCPU** e **0.5 GB ou 1 GB RAM**. Depois é só desligar o service quando não estiver usando.

---

### 12. Criar Task Definition

`ECS > Task Definitions > Create new Task Definition`

- Escolha: **AWS Fargate**

| Campo | Valor |
|---|---|
| **Task definition family** | `ecoleta-backend-task` |
| **Launch type** | `AWS Fargate` |
| **Operating system** | `Linux/X86_64` |
| **CPU** | `.25 vCPU` |
| **Memory** | `.5 GB` ou `1 GB` |
| **Task execution role** | `ecsTaskExecutionRole` |
| **Task role** | Opcional (ou `ecsTaskRole` se criar uma) |

#### Configuração do Container

| Campo | Valor |
|---|---|
| **Name** | `ecoleta-backend` |
| **Image URI** | `123456789012.dkr.ecr.us-east-1.amazonaws.com/ecoleta-backend:latest` |
| **Container port** | `8080` |
| **Protocol** | `TCP` |

---

### 13. Configurar Variáveis e Secrets na Task Definition

Na seção **Environment variables / Secrets**, adicione:

| Name | ValueFrom |
|---|---|
| `DB_URL` | `arn:aws:ssm:us-east-1:123456789012:parameter/ecoleta/prod/db-url` |
| `DB_USERNAME` | `arn:aws:ssm:us-east-1:123456789012:parameter/ecoleta/prod/db-username` |
| `DB_PASSWORD` | `arn:aws:ssm:us-east-1:123456789012:parameter/ecoleta/prod/db-password` |
| `JWT_SECRET` | `arn:aws:ssm:us-east-1:123456789012:parameter/ecoleta/prod/jwt-secret` |

**Variáveis normais:**

| Name | Value |
|---|---|
| `SERVER_PORT` | `8080` |

---

### 14. Configurar Logs no CloudWatch

Na Task Definition, habilite logs:

| Campo | Valor |
|---|---|
| **Log collection** | `Enabled` |
| **Log group** | `/ecs/ecoleta-backend` |
| **Region** | `us-east-1` |
| **Stream prefix** | `ecs` |

> 🔍 Isso ajuda **muito** para debug! Depois você verá os logs em:  
> `CloudWatch > Log groups > /ecs/ecoleta-backend`

---

### 15. Criar Security Group para o ECS

`EC2 > Security Groups > Create security group`

| Campo | Valor |
|---|---|
| **Nome** | `ecoleta-ecs-sg` |

#### Inbound Rules

| Type | Port | Source |
|---|---|---|
| Custom TCP | `8080` | `0.0.0.0/0` |

> ⚠️ Para produção, use Load Balancer na porta 80/443. Para faculdade, pode começar simples.

#### Outbound Rules

| Type | Destination |
|---|---|
| All traffic | `0.0.0.0/0` |

---

### 16. Criar ECS Service

`ECS > Clusters > ecoleta-cluster > Services > Create`

| Campo | Valor |
|---|---|
| **Launch type** | `Fargate` |
| **Task Definition** | `ecoleta-backend-task` |
| **Service name** | `ecoleta-backend-service` |
| **Desired tasks** | `1` |

#### Rede

| Campo | Valor |
|---|---|
| **VPC** | `default` |
| **Subnets** | Públicas |
| **Security Group** | `ecoleta-ecs-sg` |
| **Public IP** | `Enabled` |

> 🚨 **Importante:** Se você não ativar IP público e não tiver NAT Gateway, sua task pode não conseguir baixar a imagem do ECR ou acessar a internet. Para **menor custo**, evite NAT Gateway.

---

### 17. Testar o Deploy

Depois que o service subir:

1. `ECS > Cluster > Service > Tasks`
2. Clique na task em execução
3. Procure o campo **Public IP**

Acesse:

- 🌐 **API:** `http://PUBLIC_IP_DA_TASK:8080`
- 📚 **Swagger:** `http://PUBLIC_IP_DA_TASK:8080/swagger-ui/index.html`

---

### 18. Troubleshooting: Se a Task Parar

Se a aplicação não subir, verifique:

1. `ECS > Cluster > Service > Tasks > Stopped` — clique na task parada e veja o motivo
2. `CloudWatch > Log groups > /ecs/ecoleta-backend`

#### Problemas Comuns

| Erro | Possíveis Causas |
|---|---|
| **Connection refused (banco)** | Banco não permite conexão externa; Security Group do banco bloqueando; URL JDBC incorreta; senha incorreta; banco em subnet privada sem acesso |
| **AccessDeniedException (secrets)** | `ecsTaskExecutionRole` sem permissão para `ssm:GetParameters`; ARN do parâmetro incorreto; região errada; falta permissão `kms:Decrypt` |
| **Porta 8080 inacessível** | Security Group não liberou 8080; task sem IP público; aplicação não está ouvindo em `0.0.0.0`; service em subnet privada |

---

### 19. Configurar Domínio

#### Opção Simples: IP Público da Task

> ⚠️ Não recomendado para produção, pois o IP muda quando a task reinicia. Mas para apresentação rápida, funciona.

No DNS do seu domínio, crie:

| Tipo | Nome | Valor |
|---|---|---|
| `A` | `api` | `PUBLIC_IP_DA_TASK` |

A API ficaria: `http://api.seudominio.com:8080`

#### Opção Profissional: Application Load Balancer

```
api.seudominio.com
        │
        ▼
Application Load Balancer
        │
        ▼
   ECS Service
        │
        ▼
Task Spring Boot (porta 8080)
```

| Vantagens | Desvantagem |
|---|---|
| ✅ IP não muda para o usuário | ❌ Pode gerar custo |
| ✅ Dá para usar porta 80 | |
| ✅ Dá para configurar HTTPS | |
| ✅ Integra bem com ECS | |

---

### 20. Criar Load Balancer para ECS

`EC2 > Load Balancers > Create Load Balancer`

- Escolha: **Application Load Balancer**

| Campo | Valor |
|---|---|
| **Name** | `ecoleta-alb` |
| **Scheme** | `Internet-facing` |
| **IP address type** | `IPv4` |
| **VPC** | `default` |
| **Subnets** | Pelo menos 2 públicas |

#### Security Group do ALB

| Type | Port | Source |
|---|---|---|
| HTTP | `80` | `0.0.0.0/0` |
| HTTPS | `443` | `0.0.0.0/0` |

#### Target Group

| Campo | Valor |
|---|---|
| **Target type** | `IP` |
| **Protocol** | `HTTP` |
| **Port** | `8080` |
| **Health check path** | `/` |

> 💡 Se `/` não responder bem, use um endpoint público da sua API, como `/api/pontos` ou `/actuator/health`.

---

### 21. Ajustar ECS Service com Load Balancer

No ECS Service, configure:

| Campo | Valor |
|---|---|
| **Load balancer type** | `Application Load Balancer` |
| **Container** | `ecoleta-backend` |
| **Container port** | `8080` |
| **Target group** | `ecoleta-target-group` |

Depois, no **Security Group da task ECS**, altere a inbound rule:

| Type | Port | Source |
|---|---|---|
| Custom TCP | `8080` | Security Group do ALB |

> 🔒 Isso é **muito mais seguro** do que deixar a porta 8080 aberta para o mundo.

---

### 22. Apontar Domínio para o Load Balancer

#### Se o domínio estiver no Route 53

| Tipo | Alias | Name | Target |
|---|---|---|---|
| `A` | `Yes` | `api` | Seu Application Load Balancer |

#### Se o domínio estiver fora da AWS

| Tipo | Nome | Valor |
|---|---|---|
| `CNAME` | `api` | `ecoleta-alb-123456.us-east-1.elb.amazonaws.com` |

A API ficaria: `http://api.seudominio.com` 🎉

---

### 23. HTTPS com ACM

Se usar ALB, utilize o **AWS Certificate Manager**:

1. `AWS Certificate Manager > Request certificate`
2. Solicite certificado para: **`api.seudominio.com`**
3. Valide via DNS
4. No Load Balancer, adicione listener:
   - **HTTPS : 443**
   - Selecione o certificado ACM

🔐 URL final: **`https://api.seudominio.com`**

---

### 24. Cuidados para Manter Barato

#### ⚠️ O que pode gerar custo

- ECS Fargate rodando 24/7
- Application Load Balancer
- NAT Gateway
- RDS
- CloudWatch Logs em excesso
- Elastic IP parado/desassociado
- Transferência de dados

#### 💡 Como Economizar

| Ação | Detalhe |
|---|---|
| **Fargate mínimo** | `0.25 vCPU` + `0.5 GB RAM` ou `1 GB RAM` |
| **Evite NAT Gateway** | Use subnet pública com `Auto-assign public IP: Enabled` |
| **Evite RDS** | Prefira Neon, Supabase, Aiven ou H2 em arquivo |
| **Desligue o service** | Quando não estiver usando |

#### Comandos para Ligar/Desligar o Service

```bash
# Desligar
aws ecs update-service   --cluster ecoleta-cluster   --service ecoleta-backend-service   --desired-count 0   --region us-east-1

# Ligar
aws ecs update-service   --cluster ecoleta-cluster   --service ecoleta-backend-service   --desired-count 1   --region us-east-1
```

> ⚠️ Se usar ALB, lembre-se que ele pode cobrar mesmo com pouco tráfego. Para apresentação simples, rode **sem ALB** e acesse direto pelo IP público da task.

---

### 25. Pipeline Manual de Atualização

Sempre que alterar o código:

```bash
# Build
docker build -t ecoleta-backend .

# Tag
docker tag ecoleta-backend:latest   123456789012.dkr.ecr.us-east-1.amazonaws.com/ecoleta-backend:latest

# Push
docker push   123456789012.dkr.ecr.us-east-1.amazonaws.com/ecoleta-backend:latest

# Force new deployment
aws ecs update-service   --cluster ecoleta-cluster   --service ecoleta-backend-service   --force-new-deployment   --region us-east-1
```

---

### 26. Versão com Tags Melhores

Em vez de sempre usar `latest`, utilize versionamento semântico:

```bash
# Build com versão
docker build -t ecoleta-backend:v1 .

# Tag
docker tag ecoleta-backend:v1   123456789012.dkr.ecr.us-east-1.amazonaws.com/ecoleta-backend:v1

# Push
docker push   123456789012.dkr.ecr.us-east-1.amazonaws.com/ecoleta-backend:v1
```

Depois atualize a Task Definition para usar:

```
123456789012.dkr.ecr.us-east-1.amazonaws.com/ecoleta-backend:v1
```

> 🎓 Para trabalho de faculdade, `latest` é aceitável, mas `v1`, `v2`, `v3` fica **muito mais organizado**.

---

### 27. Checklist Final

Antes da apresentação, confira:

- [ ] O projeto gera `.jar` localmente
- [ ] O Docker build funciona
- [ ] O contêiner roda localmente
- [ ] A imagem foi enviada para o ECR
- [ ] Os parâmetros existem no Parameter Store
- [ ] Os parâmetros são `SecureString`
- [ ] A `ecsTaskExecutionRole` tem permissão para SSM
- [ ] A task consegue baixar imagem do ECR
- [ ] O contêiner sobe sem erro
- [ ] A porta 8080 está liberada corretamente
- [ ] O banco permite conexão da AWS
- [ ] A API responde pelo IP público ou domínio
- [ ] O Swagger ou endpoints principais funcionam
- [ ] Você sabe desligar o serviço para economizar 💰

---

## 🎤 Sugestão de Arquitetura para Apresentar

> *"A aplicação Ecoleta foi containerizada com Docker e publicada no **Amazon Elastic Container Registry (ECR)**, permitindo versionamento e distribuição da imagem da aplicação.*
>
> *A execução do backend é feita no **Amazon ECS** utilizando tarefas serverless com **AWS Fargate**. As credenciais sensíveis, como URL, usuário e senha do banco de dados, são armazenadas com segurança no **AWS Systems Manager Parameter Store** como `SecureString`.*
>
> *O ECS utiliza uma **IAM Role** com permissões mínimas para recuperar esses parâmetros em tempo de execução e injetá-los como variáveis de ambiente no contêiner. Dessa forma, **nenhuma credencial sensível** fica armazenada diretamente no código-fonte ou na imagem Docker."*

---

## 🏆 Recomendação Prática

### 🥉 Ambiente Mais Barato

```
ECR + ECS Fargate (sem Load Balancer) + IP público da task + Banco externo gratuito
```

> Use para testar e apresentar se não precisar de domínio bonito.

### 🥇 Ambiente Mais Profissional

```
ECR + ECS Fargate + Application Load Balancer + Domínio próprio + HTTPS + Banco externo gratuito
```

> Use se quiser impressionar na apresentação, mas **monitore os custos!**

### 🥈 Melhor Equilíbrio (Recomendado)

```
ECR + ECS Fargate + Parameter Store + Banco Neon/Supabase (sem RDS)
```

> Adicione Load Balancer/HTTPS apenas se o professor realmente precisar acessar por domínio.

---

## 📚 Referências

- [Amazon ECR Documentation](https://docs.aws.amazon.com/ecr/)
- [Amazon ECS Documentation](https://docs.aws.amazon.com/ecs/)
- [AWS Systems Manager Parameter Store](https://docs.aws.amazon.com/systems-manager/latest/userguide/systems-manager-parameter-store.html)
- [Docker Documentation](https://docs.docker.com/)
- [Spring Boot Documentation](https://docs.spring.io/spring-boot/docs/current/reference/htmlsingle/)

---

> 📝 **Documento gerado em junho de 2026** — Boa sorte na apresentação! 🚀
