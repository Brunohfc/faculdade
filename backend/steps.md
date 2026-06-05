Passo a passo: deploy do backend Spring Boot usando ECR + ECS + Parameter Store

Perfeito. Sua arquitetura vai ficar bem profissional para um trabalho de faculdade e ainda pode ser mantida com custo baixo se você usar ECS Fargate com pouca CPU/memória ou ECS em EC2 Free Tier.

Como você decidiu usar:

ECR para armazenar a imagem Docker
IAM Role para permitir que o backend leia credenciais no SSM Parameter Store
ECS para rodar o container vindo do ECR

A arquitetura ficará assim:

Docker local
   ↓
Imagem enviada para ECR
   ↓
ECS Task Definition
   ↓
ECS Service
   ↓
Container Spring Boot
   ↓
Parameter Store
   ↓
Banco de dados


Observação sobre os arquivos enviados: these documents can only be used in code execution. Isso ocorre porque o ZIP do projeto não foi extraído como texto diretamente pela plataforma. Possíveis motivos incluem: o arquivo compactado contém muitos binários, contém um .jar grande, possui estrutura de projeto em vez de documento textual simples, ou o extrator automático não conseguiu indexar o conteúdo do ZIP. Mesmo assim, consegui inspecionar via execução de código que o projeto é um backend Java Spring Boot com Maven.

Visão geral do que você vai fazer

Você vai seguir esta ordem:

Preparar o projeto para Docker
Criar um Dockerfile
Testar a imagem localmente
Criar repositório no ECR
Fazer login no ECR
Buildar e enviar a imagem para o ECR
Criar parâmetros no Parameter Store
Criar IAM Role para o ECS acessar o Parameter Store
Criar Cluster ECS
Criar Task Definition
Criar Service no ECS
Configurar rede, porta e Security Group
Testar a aplicação
Opcional: configurar domínio e HTTPS
1. Ajustar o application.properties

Seu backend precisa ler as credenciais do banco via variáveis de ambiente. Isso é importante porque o ECS consegue injetar valores vindos do Parameter Store como variáveis no container.

No seu src/main/resources/application.properties, deixe algo nesse padrão:

server.port=${SERVER_PORT:8080}

spring.datasource.url=${DB_URL}
spring.datasource.username=${DB_USERNAME}
spring.datasource.password=${DB_PASSWORD}

spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true

jwt.secret=${JWT_SECRET}


Se você estiver usando PostgreSQL:

spring.jpa.database-platform=org.hibernate.dialect.PostgreSQLDialect


Exemplo completo para PostgreSQL:

server.port=${SERVER_PORT:8080}

spring.datasource.url=${DB_URL}
spring.datasource.username=${DB_USERNAME}
spring.datasource.password=${DB_PASSWORD}
spring.datasource.driver-class-name=org.postgresql.Driver

spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.database-platform=org.hibernate.dialect.PostgreSQLDialect

jwt.secret=${JWT_SECRET}

2. Criar o Dockerfile

Na raiz do projeto, onde está o pom.xml, crie um arquivo chamado Dockerfile.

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


Esse Dockerfile faz duas coisas:

Usa Maven para compilar o projeto.
Cria uma imagem final menor só com Java Runtime e o .jar.
3. Criar .dockerignore

Na raiz do projeto, crie também um .dockerignore:

target
.git
.gitignore
README.md
*.zip
.idea
.vscode


Isso evita mandar arquivos desnecessários para o build da imagem.

4. Testar localmente com Docker

Na raiz do projeto, rode:

docker build -t ecoleta-backend .


Depois teste localmente.

Se estiver usando banco externo:

docker run --rm -p 8080:8080 \
  -e DB_URL="jdbc:postgresql://SEU_HOST:5432/SEU_BANCO" \
  -e DB_USERNAME="SEU_USUARIO" \
  -e DB_PASSWORD="SUA_SENHA" \
  -e JWT_SECRET="minha-chave-super-secreta" \
  ecoleta-backend


Acesse:

http://localhost:8080


Se tiver Swagger:

http://localhost:8080/swagger-ui/index.html

5. Criar repositório no ECR

No terminal, configure sua região. Vou usar us-east-1 como exemplo, mas você pode trocar.

aws configure


Informe:

AWS Access Key ID
AWS Secret Access Key
Default region name: us-east-1
Default output format: json


Agora crie o repositório ECR:

aws ecr create-repository \
  --repository-name ecoleta-backend \
  --region us-east-1


A resposta terá algo assim:

{
  "repository": {
    "repositoryUri": "123456789012.dkr.ecr.us-east-1.amazonaws.com/ecoleta-backend"
  }
}


Guarde o repositoryUri.

Vou chamar ele de:

123456789012.dkr.ecr.us-east-1.amazonaws.com/ecoleta-backend

6. Fazer login no ECR

Substitua 123456789012 pelo ID da sua conta AWS.

aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin 123456789012.dkr.ecr.us-east-1.amazonaws.com


Se der certo, aparecerá:

Login Succeeded

7. Buildar, taguear e enviar imagem para o ECR

Build local:

docker build -t ecoleta-backend .


Tag para o ECR:

docker tag ecoleta-backend:latest 123456789012.dkr.ecr.us-east-1.amazonaws.com/ecoleta-backend:latest


Push:

docker push 123456789012.dkr.ecr.us-east-1.amazonaws.com/ecoleta-backend:latest


Agora sua imagem está no ECR.

8. Criar parâmetros no Parameter Store

Vá no AWS Console:

Systems Manager > Parameter Store > Create parameter


Crie estes parâmetros como SecureString:

/ecoleta/prod/db-url
/ecoleta/prod/db-username
/ecoleta/prod/db-password
/ecoleta/prod/jwt-secret


Exemplo:

/ecoleta/prod/db-url

Tipo: SecureString

Valor:

jdbc:postgresql://seu-host-do-banco:5432/ecoleta

/ecoleta/prod/db-username

Tipo: SecureString

Valor:

usuario_do_banco

/ecoleta/prod/db-password

Tipo: SecureString

Valor:

senha_do_banco

/ecoleta/prod/jwt-secret

Tipo: SecureString

Valor:

uma-chave-jwt-bem-grande-e-secreta


Também dá para criar via CLI:

aws ssm put-parameter \
  --name "/ecoleta/prod/db-url" \
  --value "jdbc:postgresql://seu-host:5432/ecoleta" \
  --type "SecureString" \
  --region us-east-1

aws ssm put-parameter \
  --name "/ecoleta/prod/db-username" \
  --value "usuario_do_banco" \
  --type "SecureString" \
  --region us-east-1

aws ssm put-parameter \
  --name "/ecoleta/prod/db-password" \
  --value "senha_do_banco" \
  --type "SecureString" \
  --region us-east-1

aws ssm put-parameter \
  --name "/ecoleta/prod/jwt-secret" \
  --value "uma-chave-jwt-bem-grande-e-secreta" \
  --type "SecureString" \
  --region us-east-1

9. Criar IAM Role para ECS acessar Parameter Store

No ECS, normalmente você trabalha com duas roles:

ecsTaskExecutionRole

Usada pelo ECS para:

baixar imagem do ECR
enviar logs para CloudWatch
buscar secrets no Parameter Store
ecsTaskRole

Usada pela sua aplicação dentro do container, caso ela chame APIs da AWS diretamente.

No seu caso, como os secrets serão injetados pelo próprio ECS na Task Definition, a permissão de SSM precisa estar na Task Execution Role.

10. Criar a ecsTaskExecutionRole

No Console AWS:

IAM > Roles > Create Role


Escolha:

AWS service > Elastic Container Service > Elastic Container Service Task


Adicione a policy gerenciada:

AmazonECSTaskExecutionRolePolicy


Nome:

ecsTaskExecutionRole


Agora adicione uma policy extra para o Parameter Store.

Vá em:

IAM > Policies > Create Policy > JSON


Use:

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


Troque:

us-east-1
123456789012


pelos dados da sua conta.

Nome da policy:

EcoletaReadParameterStorePolicy


Depois anexe essa policy à role:

ecsTaskExecutionRole

11. Criar Cluster ECS

Vá em:

ECS > Clusters > Create Cluster


Escolha:

AWS Fargate serverless


Nome:

ecoleta-cluster


Crie o cluster.

Observação sobre custo

Para ser mais simples, use Fargate.

Para ser potencialmente mais barato usando Free Tier, você poderia rodar ECS sobre EC2, mas a configuração é mais trabalhosa.

Para faculdade, eu recomendo:

ECS Fargate com 0.25 vCPU e 0.5 GB ou 1 GB RAM


E depois desligar o service quando não estiver usando.

12. Criar Task Definition

Vá em:

ECS > Task Definitions > Create new Task Definition


Escolha:

AWS Fargate


Configurações:

Task definition family: ecoleta-backend-task
Launch type: AWS Fargate
Operating system: Linux/X86_64
CPU: .25 vCPU
Memory: .5 GB ou 1 GB
Task execution role: ecsTaskExecutionRole
Task role: opcional ou ecsTaskRole se você criar uma

Container

Nome:

ecoleta-backend


Image URI:

123456789012.dkr.ecr.us-east-1.amazonaws.com/ecoleta-backend:latest


Port mapping:

Container port: 8080
Protocol: TCP

13. Configurar variáveis e secrets na Task Definition

Na parte de container, configure os secrets vindos do Parameter Store.

Você quer mapear assim:

Variável no Spring Boot	Parameter Store
DB_URL	/ecoleta/prod/db-url
DB_USERNAME	/ecoleta/prod/db-username
DB_PASSWORD	/ecoleta/prod/db-password
JWT_SECRET	/ecoleta/prod/jwt-secret

No ECS, em Environment variables / Secrets, adicione:

Name: DB_URL
ValueFrom: arn:aws:ssm:us-east-1:123456789012:parameter/ecoleta/prod/db-url

Name: DB_USERNAME
ValueFrom: arn:aws:ssm:us-east-1:123456789012:parameter/ecoleta/prod/db-username

Name: DB_PASSWORD
ValueFrom: arn:aws:ssm:us-east-1:123456789012:parameter/ecoleta/prod/db-password

Name: JWT_SECRET
ValueFrom: arn:aws:ssm:us-east-1:123456789012:parameter/ecoleta/prod/jwt-secret


Variáveis normais:

SERVER_PORT=8080

14. Configurar logs no CloudWatch

Na Task Definition, habilite logs:

Log collection: enabled
Log group: /ecs/ecoleta-backend
Region: us-east-1
Stream prefix: ecs


Isso ajuda muito para debug.

Depois você verá logs em:

CloudWatch > Log groups > /ecs/ecoleta-backend

15. Criar Security Group para o ECS

Vá em:

EC2 > Security Groups > Create security group


Nome:

ecoleta-ecs-sg


Inbound rules:

Se for testar direto com IP público da task:

Type: Custom TCP
Port: 8080
Source: 0.0.0.0/0


Para produção, melhor usar Load Balancer na porta 80/443, mas para faculdade você pode começar simples.

Outbound rules:

All traffic
Destination: 0.0.0.0/0

16. Criar ECS Service

Vá em:

ECS > Clusters > ecoleta-cluster > Services > Create


Configurações:

Launch type: Fargate
Task Definition: ecoleta-backend-task
Service name: ecoleta-backend-service
Desired tasks: 1


Rede:

VPC: default
Subnets: públicas
Security Group: ecoleta-ecs-sg
Public IP: enabled


Importante:

Auto-assign public IP: Enabled


Se você não ativar IP público e não tiver NAT Gateway, sua task pode não conseguir baixar imagem do ECR ou acessar internet.

Para menor custo, evite NAT Gateway, porque ele costuma gerar custo relevante.

17. Testar o deploy

Depois que o service subir, vá em:

ECS > Cluster > Service > Tasks


Clique na task em execução.

Procure o campo:

Public IP


Acesse:

http://PUBLIC_IP_DA_TASK:8080


Ou Swagger:

http://PUBLIC_IP_DA_TASK:8080/swagger-ui/index.html

18. Se a task parar, veja os logs

Se a aplicação não subir, verifique:

ECS > Cluster > Service > Tasks > Stopped


Clique na task parada e veja o motivo.

Também confira:

CloudWatch > Log groups > /ecs/ecoleta-backend


Problemas comuns:

Erro de banco
Connection refused


Possíveis causas:

banco não permite conexão externa
Security Group do banco bloqueando
URL JDBC incorreta
senha incorreta
banco em subnet privada sem acesso
Erro de secrets
AccessDeniedException


Possíveis causas:

ecsTaskExecutionRole sem permissão para ssm:GetParameters
ARN do parâmetro incorreto
região errada
falta permissão kms:Decrypt
Erro de porta
Application started on port 8080 but inaccessible


Possíveis causas:

Security Group não liberou 8080
task sem IP público
aplicação não está ouvindo em 0.0.0.0
service está em subnet privada
19. Configurar domínio

Você tem domínio registrado. Para usar domínio com ECS, existem duas opções.

Opção simples: usar IP público da Task

Não recomendo muito, porque o IP da task pode mudar quando ela reiniciar.

Mas para apresentação rápida, funciona temporariamente.

No DNS do seu domínio, crie:

Tipo: A
Nome: api
Valor: PUBLIC_IP_DA_TASK


Ficaria:

http://api.seudominio.com:8080


Desvantagem:

Se a task reiniciar, o IP muda.
Precisa usar :8080.
Opção melhor: Application Load Balancer

Mais profissional.

Arquitetura:

api.seudominio.com
   ↓
Application Load Balancer
   ↓
ECS Service
   ↓
Task Spring Boot na porta 8080


Vantagens:

IP não muda para o usuário.
Dá para usar porta 80.
Dá para configurar HTTPS.
Integra bem com ECS.

Desvantagem:

Pode gerar custo.
Para menor custo, talvez você queira evitar se for só apresentação curta.
20. Criar Load Balancer para ECS

Se decidir usar ALB:

Vá em:

EC2 > Load Balancers > Create Load Balancer


Escolha:

Application Load Balancer


Configuração:

Name: ecoleta-alb
Scheme: Internet-facing
IP address type: IPv4
VPC: default
Subnets: pelo menos 2 públicas


Security Group do ALB:

Inbound:

HTTP 80 from 0.0.0.0/0
HTTPS 443 from 0.0.0.0/0


Target Group:

Target type: IP
Protocol: HTTP
Port: 8080
Health check path: /


Se / não responder bem, use algum endpoint público da sua API, por exemplo:

/api/pontos


ou o endpoint de health se existir:

/actuator/health


Se não tiver actuator, você pode adicionar depois.

21. Ajustar ECS Service com Load Balancer

No ECS Service, configure Load Balancer:

Load balancer type: Application Load Balancer
Container: ecoleta-backend
Container port: 8080
Target group: ecoleta-target-group


Depois, no Security Group da task ECS, altere inbound:

Type: Custom TCP
Port: 8080
Source: Security Group do ALB


Isso é melhor do que deixar 8080 aberto para o mundo.

22. Apontar domínio para o Load Balancer

Se seu domínio estiver no Route 53:

Crie registro:

Tipo: A
Alias: Yes
Name: api
Target: seu Application Load Balancer


Se seu domínio estiver fora da AWS:

Crie um CNAME:

Tipo: CNAME
Nome: api
Valor: DNS_NAME_DO_LOAD_BALANCER


Exemplo:

ecoleta-alb-123456.us-east-1.elb.amazonaws.com


A API ficaria:

http://api.seudominio.com

23. HTTPS com ACM

Se usar ALB, use o AWS Certificate Manager.

Vá em:

AWS Certificate Manager > Request certificate


Solicite certificado para:

api.seudominio.com


Valide via DNS.

Depois vá no Load Balancer e adicione listener:

HTTPS : 443


Selecione o certificado ACM.

A URL final:

https://api.seudominio.com

24. Cuidados para manter barato

Para seu caso, esta parte é importante.

O que pode gerar custo
ECS Fargate rodando 24/7
Application Load Balancer
NAT Gateway
RDS
CloudWatch Logs em excesso
Elastic IP parado/desassociado
Transferência de dados
Como economizar
Use Fargate com menor configuração possível:
0.25 vCPU
0.5 GB RAM


ou

0.25 vCPU
1 GB RAM

Evite NAT Gateway.

Use subnet pública com:

Auto-assign public IP: Enabled

Evite RDS para trabalho de faculdade.

Prefira:

Neon
Supabase
Aiven
H2 em arquivo

Desligue o service quando não for usar:
aws ecs update-service \
  --cluster ecoleta-cluster \
  --service ecoleta-backend-service \
  --desired-count 0 \
  --region us-east-1


Para ligar de novo:

aws ecs update-service \
  --cluster ecoleta-cluster \
  --service ecoleta-backend-service \
  --desired-count 1 \
  --region us-east-1

Se usar ALB, lembre que ele pode cobrar mesmo com pouco tráfego.

Para apresentação simples, você pode rodar sem ALB e acessar direto pelo IP público da task.

25. Pipeline manual de atualização

Sempre que você alterar o código:

docker build -t ecoleta-backend .

docker tag ecoleta-backend:latest 123456789012.dkr.ecr.us-east-1.amazonaws.com/ecoleta-backend:latest

docker push 123456789012.dkr.ecr.us-east-1.amazonaws.com/ecoleta-backend:latest


Depois force novo deploy no ECS:

aws ecs update-service \
  --cluster ecoleta-cluster \
  --service ecoleta-backend-service \
  --force-new-deployment \
  --region us-east-1

26. Versão com tags melhores

Em vez de sempre usar latest, você pode usar versão:

docker build -t ecoleta-backend:v1 .

docker tag ecoleta-backend:v1 123456789012.dkr.ecr.us-east-1.amazonaws.com/ecoleta-backend:v1

docker push 123456789012.dkr.ecr.us-east-1.amazonaws.com/ecoleta-backend:v1


Depois atualize a Task Definition para usar:

123456789012.dkr.ecr.us-east-1.amazonaws.com/ecoleta-backend:v1


Para trabalho de faculdade, latest é aceitável, mas v1, v2, v3 fica mais organizado.

27. Checklist final

Antes da apresentação, confira:

 O projeto gera .jar localmente
 O Docker build funciona
 O container roda localmente
 A imagem foi enviada para o ECR
 Os parâmetros existem no Parameter Store
 Os parâmetros são SecureString
 A ecsTaskExecutionRole tem permissão para SSM
 A task consegue baixar imagem do ECR
 O container sobe sem erro
 A porta 8080 está liberada corretamente
 O banco permite conexão da AWS
 A API responde pelo IP público ou domínio
 O Swagger ou endpoints principais funcionam
 Você sabe desligar o serviço para economizar
Sugestão de arquitetura para apresentar no trabalho

Você pode descrever assim:

A aplicação Ecoleta foi containerizada com Docker e publicada no Amazon Elastic Container Registry, permitindo versionamento e distribuição da imagem da aplicação.

A execução do backend é feita no Amazon ECS utilizando tarefas serverless com AWS Fargate. As credenciais sensíveis, como URL, usuário e senha do banco de dados, são armazenadas com segurança no AWS Systems Manager Parameter Store como SecureString.

O ECS utiliza uma IAM Role com permissões mínimas para recuperar esses parâmetros em tempo de execução e injetá-los como variáveis de ambiente no container. Dessa forma, nenhuma credencial sensível fica armazenada diretamente no código-fonte ou na imagem Docker.

Minha recomendação prática para você

Para gastar o mínimo possível:

Ambiente mais barato
ECR + ECS Fargate sem Load Balancer + IP público da task + banco externo gratuito


Use isso para testar e apresentar se não precisar de domínio bonito.

Ambiente mais profissional
ECR + ECS Fargate + Application Load Balancer + domínio próprio + HTTPS + banco externo gratuito


Use isso se quiser impressionar na apresentação, mas monitore custos.

Melhor equilíbrio

Eu faria:

ECR + ECS Fargate + Parameter Store + banco Neon/Supabase + sem RDS


E só adicionaria Load Balancer/HTTPS se o professor realmente precisar acessar por domínio.