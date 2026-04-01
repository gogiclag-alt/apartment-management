# Stage 1: Build
FROM node:20-alpine AS build
WORKDIR /app

# Accept build-time API URL
ARG VITE_API_URL
ENV VITE_API_URL=${VITE_API_URL}

# Copy package files
COPY package*.json ./

# Install dependencies (use ci if lockfile present, else install)
RUN npm ci || npm install

# Copy source code
COPY . .

# Build the application (Vite build)
RUN npm run build

# Stage 2: Serve with Nginx
FROM nginx:alpine AS final

# Copy custom nginx configuration
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy built assets from build stage
COPY --from=build /app/dist /usr/share/nginx/html

# Copy uploads directory placeholder (will be overridden by volume)
RUN mkdir -p /usr/share/nginx/html/uploads

# Expose port 80
EXPOSE 80

# Start nginx
CMD ["nginx", "-g", "daemon off;"]
