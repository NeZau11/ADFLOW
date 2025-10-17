
FROM node:20-alpine

WORKDIR /app

# Copiar package files
COPY package*.json ./

# Instalar dependências
RUN npm ci

# Copiar código
COPY . .

# Expor porta
EXPOSE 3000

# Comando será definido no docker-compose para permitir hot reload
CMD ["npm", "run", "dev"]