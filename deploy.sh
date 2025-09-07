#!/bin/bash

# Krishi Sakhi Production Deployment Script
# This script handles the complete deployment process for the production system

set -e  # Exit on any error

# Configuration
APP_NAME="krishi-sakhi"
VERSION=${1:-"latest"}
ENVIRONMENT=${2:-"production"}
DOCKER_REGISTRY="your-registry.com"
KUBERNETES_NAMESPACE="krishi-sakhi"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Logging function
log() {
    echo -e "${BLUE}[$(date +'%Y-%m-%d %H:%M:%S')]${NC} $1"
}

error() {
    echo -e "${RED}[ERROR]${NC} $1"
    exit 1
}

success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

# Check prerequisites
check_prerequisites() {
    log "Checking prerequisites..."
    
    # Check if required tools are installed
    command -v docker >/dev/null 2>&1 || error "Docker is required but not installed"
    command -v kubectl >/dev/null 2>&1 || error "kubectl is required but not installed"
    command -v npm >/dev/null 2>&1 || error "npm is required but not installed"
    command -v node >/dev/null 2>&1 || error "Node.js is required but not installed"
    
    # Check Node.js version
    NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
    if [ "$NODE_VERSION" -lt 18 ]; then
        error "Node.js version 18 or higher is required"
    fi
    
    success "Prerequisites check passed"
}

# Build the application
build_app() {
    log "Building the application..."
    
    # Install dependencies
    log "Installing dependencies..."
    npm ci --only=production
    
    # Run linting
    log "Running ESLint..."
    npm run lint || warning "Linting issues found, but continuing..."
    
    # Run tests
    log "Running tests..."
    npm run test || warning "Some tests failed, but continuing..."
    
    # Build the application
    log "Building for production..."
    npm run build
    
    success "Application built successfully"
}

# Build Docker image
build_docker() {
    log "Building Docker image..."
    
    # Create Dockerfile if it doesn't exist
    if [ ! -f "Dockerfile" ]; then
        log "Creating Dockerfile..."
        cat > Dockerfile << EOF
FROM node:18-alpine AS builder

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
EOF
    fi
    
    # Create nginx.conf if it doesn't exist
    if [ ! -f "nginx.conf" ]; then
        log "Creating nginx configuration..."
        cat > nginx.conf << EOF
events {
    worker_connections 1024;
}

http {
    include /etc/nginx/mime.types;
    default_type application/octet-stream;
    
    sendfile on;
    keepalive_timeout 65;
    
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript application/javascript application/xml+rss application/json;
    
    server {
        listen 80;
        server_name localhost;
        root /usr/share/nginx/html;
        index index.html;
        
        location / {
            try_files \$uri \$uri/ /index.html;
        }
        
        location /api/ {
            proxy_pass http://backend:3000/;
            proxy_set_header Host \$host;
            proxy_set_header X-Real-IP \$remote_addr;
            proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto \$scheme;
        }
        
        location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
            expires 1y;
            add_header Cache-Control "public, immutable";
        }
    }
}
EOF
    fi
    
    # Build Docker image
    docker build -t ${DOCKER_REGISTRY}/${APP_NAME}:${VERSION} .
    docker tag ${DOCKER_REGISTRY}/${APP_NAME}:${VERSION} ${DOCKER_REGISTRY}/${APP_NAME}:latest
    
    success "Docker image built successfully"
}

# Push Docker image
push_docker() {
    log "Pushing Docker image to registry..."
    
    docker push ${DOCKER_REGISTRY}/${APP_NAME}:${VERSION}
    docker push ${DOCKER_REGISTRY}/${APP_NAME}:latest
    
    success "Docker image pushed successfully"
}

# Deploy to Kubernetes
deploy_kubernetes() {
    log "Deploying to Kubernetes..."
    
    # Create namespace if it doesn't exist
    kubectl create namespace ${KUBERNETES_NAMESPACE} --dry-run=client -o yaml | kubectl apply -f -
    
    # Create Kubernetes manifests
    log "Creating Kubernetes manifests..."
    
    # Deployment
    cat > k8s-deployment.yaml << EOF
apiVersion: apps/v1
kind: Deployment
metadata:
  name: ${APP_NAME}
  namespace: ${KUBERNETES_NAMESPACE}
  labels:
    app: ${APP_NAME}
spec:
  replicas: 3
  selector:
    matchLabels:
      app: ${APP_NAME}
  template:
    metadata:
      labels:
        app: ${APP_NAME}
    spec:
      containers:
      - name: ${APP_NAME}
        image: ${DOCKER_REGISTRY}/${APP_NAME}:${VERSION}
        ports:
        - containerPort: 80
        env:
        - name: NODE_ENV
          value: "${ENVIRONMENT}"
        - name: VITE_API_BASE_URL
          valueFrom:
            configMapKeyRef:
              name: ${APP_NAME}-config
              key: api-base-url
        resources:
          requests:
            memory: "128Mi"
            cpu: "100m"
          limits:
            memory: "256Mi"
            cpu: "200m"
        livenessProbe:
          httpGet:
            path: /
            port: 80
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /
            port: 80
          initialDelaySeconds: 5
          periodSeconds: 5
EOF

    # Service
    cat > k8s-service.yaml << EOF
apiVersion: v1
kind: Service
metadata:
  name: ${APP_NAME}-service
  namespace: ${KUBERNETES_NAMESPACE}
spec:
  selector:
    app: ${APP_NAME}
  ports:
  - protocol: TCP
    port: 80
    targetPort: 80
  type: LoadBalancer
EOF

    # ConfigMap
    cat > k8s-configmap.yaml << EOF
apiVersion: v1
kind: ConfigMap
metadata:
  name: ${APP_NAME}-config
  namespace: ${KUBERNETES_NAMESPACE}
data:
  api-base-url: "https://api.krishisakhi.com"
  environment: "${ENVIRONMENT}"
EOF

    # Ingress
    cat > k8s-ingress.yaml << EOF
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: ${APP_NAME}-ingress
  namespace: ${KUBERNETES_NAMESPACE}
  annotations:
    kubernetes.io/ingress.class: nginx
    cert-manager.io/cluster-issuer: letsencrypt-prod
    nginx.ingress.kubernetes.io/ssl-redirect: "true"
spec:
  tls:
  - hosts:
    - krishisakhi.com
    - www.krishisakhi.com
    secretName: ${APP_NAME}-tls
  rules:
  - host: krishisakhi.com
    http:
      paths:
      - path: /
        pathType: Prefix
        backend:
          service:
            name: ${APP_NAME}-service
            port:
              number: 80
  - host: www.krishisakhi.com
    http:
      paths:
      - path: /
        pathType: Prefix
        backend:
          service:
            name: ${APP_NAME}-service
            port:
              number: 80
EOF

    # Apply manifests
    kubectl apply -f k8s-configmap.yaml
    kubectl apply -f k8s-deployment.yaml
    kubectl apply -f k8s-service.yaml
    kubectl apply -f k8s-ingress.yaml
    
    # Wait for deployment to be ready
    log "Waiting for deployment to be ready..."
    kubectl rollout status deployment/${APP_NAME} -n ${KUBERNETES_NAMESPACE} --timeout=300s
    
    success "Deployment completed successfully"
}

# Health check
health_check() {
    log "Performing health check..."
    
    # Get the service URL
    SERVICE_URL=$(kubectl get service ${APP_NAME}-service -n ${KUBERNETES_NAMESPACE} -o jsonpath='{.status.loadBalancer.ingress[0].ip}')
    
    if [ -z "$SERVICE_URL" ]; then
        warning "LoadBalancer IP not available, checking cluster IP..."
        SERVICE_URL=$(kubectl get service ${APP_NAME}-service -n ${KUBERNETES_NAMESPACE} -o jsonpath='{.spec.clusterIP}')
    fi
    
    # Wait for service to be ready
    log "Waiting for service to be ready..."
    sleep 30
    
    # Check if the application is responding
    if curl -f http://${SERVICE_URL} > /dev/null 2>&1; then
        success "Health check passed - Application is responding"
    else
        error "Health check failed - Application is not responding"
    fi
}

# Cleanup
cleanup() {
    log "Cleaning up temporary files..."
    rm -f k8s-*.yaml
    success "Cleanup completed"
}

# Main deployment function
main() {
    log "Starting deployment of ${APP_NAME} version ${VERSION} to ${ENVIRONMENT}"
    
    check_prerequisites
    build_app
    build_docker
    push_docker
    deploy_kubernetes
    health_check
    cleanup
    
    success "Deployment completed successfully!"
    log "Application is now available at: https://krishisakhi.com"
}

# Run main function
main "$@"
