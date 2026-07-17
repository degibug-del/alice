# Installation & Self-Hosting Guide

Deploy Alice (Spectral Backend + Studio 2.0) to your own infrastructure.

## Quick Start (5 minutes)

### Option 1: Cloudflare (Recommended)

Fastest to deploy, free tier available.

```bash
# 1. Clone repo
git clone https://github.com/diegorincon/alice.git
cd alice

# 2. Install dependencies
npm install

# 3. Install Wrangler CLI
npm install -g @cloudflare/wrangler

# 4. Authenticate
wrangler login

# 5. Deploy frontend (Cloudflare Pages)
npm run build
npm run worker:deploy

# 6. Your app is live!
echo "Frontend: https://your-project.pages.dev"
echo "API: https://your-project.pages.dev/api/spectral/analyze"
```

### Option 2: Local Development

```bash
# Clone, install, and run
git clone https://github.com/diegorincon/alice.git
cd alice
npm install
npm run dev

# Open http://localhost:3000/alice
```

---

## Detailed Deployment Guides

### 1. Cloudflare Pages + Workers (Recommended)

**Why**: Free tier, global CDN, instant scaling, no ops needed.

#### Prerequisites
- Cloudflare account (free)
- Node.js 18+
- Git

#### Steps

**A. Setup Cloudflare project**

```bash
# Create new project
wrangler init alice-backend

# Or update existing wrangler.toml
```

**B. Configure Pages**

```toml
# wrangler.toml
name = "alice"
main = "worker/src/index.ts"
compatibility_date = "2024-01-01"

routes = [
  { pattern = "example.com/api/spectral/*", zone_name = "example.com" }
]

[env.production]
routes = [
  { pattern = "example.com/api/spectral/*", zone_name = "example.com" }
]
```

**C. Deploy**

```bash
# Frontend
wrangler pages deploy out/

# Backend
wrangler deploy --env production
```

**D. Set environment variables** (optional)

```bash
# For future D1 database
wrangler d1 create phronesis-db
wrangler d1 info phronesis-db  # Get ID
```

#### Monitoring

```bash
# View logs
wrangler tail

# Check deployments
wrangler deployments list
```

---

### 2. Docker (Self-hosted)

**Why**: Run on your own VPS, full control, portable.

#### Prerequisites
- Docker
- Docker Compose (optional)

#### A. Create Dockerfile

```dockerfile
# Dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

RUN npm run build

EXPOSE 3000

CMD ["npm", "start"]
```

#### B. Build and run

```bash
# Build image
docker build -t alice:latest .

# Run container
docker run -p 3000:3000 \
  -e SPECTRAL_API_URL=http://localhost:3000/api/spectral \
  alice:latest

# Open http://localhost:3000/alice
```

#### C. Docker Compose (Production)

```yaml
# docker-compose.yml
version: '3.8'

services:
  alice:
    build: .
    ports:
      - "3000:3000"
    environment:
      NODE_ENV: production
      SPECTRAL_API_URL: http://localhost:3000/api/spectral
    volumes:
      - ./data:/app/data  # For calibration data
    restart: always

  # Optional: PostgreSQL for feedback storage
  postgres:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: alice
      POSTGRES_PASSWORD: secure_password
    volumes:
      - postgres_data:/var/lib/postgresql/data
    restart: always

volumes:
  postgres_data:
```

**Run:**

```bash
docker-compose up -d
# App at http://localhost:3000
```

---

### 3. Kubernetes

**Why**: Production-grade, auto-scaling, self-healing.

#### Prerequisites
- Kubernetes cluster (1.20+)
- kubectl
- Helm (optional)

#### A. Create Kubernetes manifests

```yaml
# k8s/deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: alice
spec:
  replicas: 3
  selector:
    matchLabels:
      app: alice
  template:
    metadata:
      labels:
        app: alice
    spec:
      containers:
      - name: alice
        image: your-registry/alice:latest
        ports:
        - containerPort: 3000
        resources:
          requests:
            memory: "256Mi"
            cpu: "250m"
          limits:
            memory: "512Mi"
            cpu: "500m"
        env:
        - name: NODE_ENV
          value: "production"
```

```yaml
# k8s/service.yaml
apiVersion: v1
kind: Service
metadata:
  name: alice
spec:
  type: LoadBalancer
  ports:
  - port: 80
    targetPort: 3000
  selector:
    app: alice
```

#### B. Deploy

```bash
# Apply manifests
kubectl apply -f k8s/

# Check status
kubectl get pods
kubectl logs -f deployment/alice

# Access
kubectl port-forward svc/alice 3000:80
```

#### C. Production setup (with Helm)

```bash
# Create values.yaml
cat > values.yaml <<EOF
image:
  repository: your-registry/alice
  tag: latest
replicaCount: 3
resources:
  requests:
    memory: "256Mi"
    cpu: "250m"
EOF

# Deploy with Helm
helm install alice ./helm -f values.yaml
```

---

### 4. Vercel (Alternative)

**Why**: Git-based deploys, easy preview URLs, integrated with Next.js.

#### Steps

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Authenticate and follow prompts
```

Or connect GitHub repo to Vercel UI.

---

## Configuration

### Environment Variables

```bash
# Frontend
NEXT_PUBLIC_SPECTRAL_API_URL=https://api.example.com/api/spectral

# Backend
SPECTRAL_DB_URL=postgresql://user:pass@localhost:5432/alice
NODE_ENV=production
```

### Database Setup (Optional)

Store feedback for calibration:

```bash
# With D1 (Cloudflare)
wrangler d1 create phronesis-db
wrangler d1 execute phronesis-db --remote --file=schema.sql

# With PostgreSQL
psql -U alice < schema.sql

# With SQLite (local)
sqlite3 alice.db < schema.sql
```

### SSL/TLS

```bash
# With Cloudflare (automatic)
# Already included

# With Let's Encrypt
certbot certonly --standalone -d api.example.com

# Update nginx/reverse proxy config
```

---

## Scaling

### Horizontal Scaling

**Cloudflare Workers**:
- Automatic, no config needed
- Free tier: 100k requests/day

**Docker/Kubernetes**:
- Increase replicas: `kubectl scale deployment alice --replicas=10`
- Add load balancer (nginx, HAProxy)
- Monitor with Prometheus/Grafana

### Performance Tuning

```javascript
// Cache analysis results
const cache = new Map()

export async function analyzeAsk(ask) {
  const hash = sha256(ask)
  if (cache.has(hash)) return cache.get(hash)
  
  const result = await spectralAnalyzer.analyze(ask)
  cache.set(hash, result)
  return result
}
```

### Database Indexing

```sql
-- For feedback queries
CREATE INDEX idx_coherence_predicted ON spectral_feedback(coherence_predicted);
CREATE INDEX idx_created_at ON spectral_feedback(created_at DESC);
```

---

## Monitoring & Debugging

### Logs

```bash
# Cloudflare Workers
wrangler tail

# Docker
docker logs -f alice

# Kubernetes
kubectl logs -f deployment/alice
```

### Metrics

```bash
# Check API latency
curl -w "@curl-format.txt" -o /dev/null -s http://localhost:3000/api/spectral/health

# Monitor memory usage
ps aux | grep node
```

### Health Checks

```bash
# Endpoint health
curl http://localhost:3000/api/spectral/health
# Returns: {"status": "ok", "service": "spectral-analyzer"}

# Database connection
curl http://localhost:3000/api/spectral/stats
# Returns calibration stats
```

---

## Backup & Recovery

### Cloudflare (Automatic)

- All deployments versioned
- Rollback available in UI

### Self-hosted

```bash
# Backup database
pg_dump alice > backup-$(date +%Y-%m-%d).sql

# Backup calibration data
cp calibration-dataset.json calibration-dataset-$(date +%Y-%m-%d).json

# Backup Docker volumes
docker cp alice:/app/data ./backup/
```

---

## Troubleshooting

### Issue: 500 error on analyze endpoint

```bash
# Check logs
wrangler tail --format pretty

# Test locally
npm run dev
curl -X POST http://localhost:3000/api/spectral/analyze \
  -H "Content-Type: application/json" \
  -d '{"text":"test"}'
```

### Issue: Slow requests

```bash
# Profile CPU usage
node --prof app.js
node --prof-process isolate-*.log > profile.txt

# Check dependencies
npm audit
npm update
```

### Issue: Database connection fails

```bash
# Test connection
psql -U alice -h localhost -d alice -c "SELECT 1"

# Check D1
wrangler d1 info phronesis-db
```

---

## Production Checklist

- [ ] SSL/TLS certificates
- [ ] Environment variables configured
- [ ] Database backups enabled
- [ ] Monitoring/alerting setup
- [ ] Rate limiting enabled
- [ ] CORS configured
- [ ] Logs aggregation (optional)
- [ ] Disaster recovery plan

---

## Getting Help

- **Docs**: https://github.com/diegorincon/alice/wiki
- **Issues**: https://github.com/diegorincon/alice/issues
- **Discussions**: https://github.com/diegorincon/alice/discussions
- **Email**: degibug@icloud.com
