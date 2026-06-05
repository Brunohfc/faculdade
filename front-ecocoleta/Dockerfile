# ============================================================
# Estágio 1: Build da aplicação Vue 3 + Vite
# ============================================================
FROM node:20-alpine AS build

WORKDIR /app

# Copia os arquivos de dependências primeiro (melhor cache de camadas)
COPY package*.json ./

# Instala as dependências
RUN npm ci --only=production && npm cache clean --force

# Copia o restante do código fonte
COPY . .

# Define a variável de ambiente da API (pode ser sobrescrita no docker run)
ARG VITE_API_URL=http://localhost:8080
ENV VITE_API_URL=$VITE_API_URL

# Gera o build de produção
RUN npm run build

# ============================================================
# Estágio 2: Servir com Nginx (imagem final leve)
# ============================================================
FROM nginx:1.27-alpine

# Remove a configuração padrão do nginx
RUN rm -rf /usr/share/nginx/html/*

# Copia os arquivos do build para o diretório do nginx
COPY --from=build /app/dist /usr/share/nginx/html

# Copia uma configuração customizada do nginx para SPA (suporte a Vue Router)
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Expõe a porta 80
EXPOSE 80

# Healthcheck para verificar se o nginx está respondendo
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD wget -qO- http://localhost:80/ || exit 1

CMD ["nginx", "-g", "daemon off;"]