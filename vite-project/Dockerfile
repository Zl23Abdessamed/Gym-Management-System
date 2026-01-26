# Build stage
FROM node:22 AS build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# Serve stage
FROM node:22-alpine AS serve
WORKDIR /app
COPY --from=build /app/dist .
RUN npm install -g serve
EXPOSE 5173
CMD ["serve", "-s", ".", "-l", "5173"]
