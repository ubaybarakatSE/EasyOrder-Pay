# Stage 1: Install dependencies and run automated tests
FROM node:22-alpine AS test

WORKDIR /app

COPY package.json ./

RUN npm install --no-audit --no-fund

COPY index.html ./
COPY src ./src
COPY tests ./tests

RUN npm run coverage

# Stage 2: Serve the application using unprivileged Nginx
FROM nginxinc/nginx-unprivileged:stable-alpine AS runtime

COPY --from=test /app/index.html /usr/share/nginx/html/index.html
COPY --from=test /app/src/ /usr/share/nginx/html/src/

COPY nginx/default.conf /etc/nginx/conf.d/default.conf

EXPOSE 8080

USER 101

CMD ["nginx", "-g", "daemon off;"]
