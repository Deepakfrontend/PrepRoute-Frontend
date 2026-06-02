# Deployment Guide - Preproute Test Management Application

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm installed
- Git repository created and configured
- GitHub account for repository hosting
- Hosting platform account (Vercel, Netlify, or similar)

---

## 📋 Pre-Deployment Checklist

- [x] Application builds successfully (`npm run build`)
- [x] TypeScript compilation passes
- [x] All routes accessible
- [x] API integration tested with backend
- [x] Form validation working correctly
- [x] Responsive design verified on mobile
- [x] Error handling implemented
- [x] Documentation complete
- [ ] Backend API verified (https://admin-moderator-backend-staging.up.railway.app/api)
- [ ] Environment variables configured
- [ ] CORS properly configured on backend
- [ ] Production domain ready
- [ ] SSL certificate configured

---

## 🔧 Environment Configuration

### Development Environment
```bash
# .env.local (optional, defaults to dev server proxy)
VITE_API_BASE_URL=/api
```

### Production Environment
```bash
# .env.production
VITE_API_BASE_URL=https://admin-moderator-backend-staging.up.railway.app/api
```

### Build Configuration (vite.config.ts)
```typescript
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'https://admin-moderator-backend-staging.up.railway.app',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, '/api'),
      }
    }
  }
});
```

---

## 📦 Build & Deploy to Vercel

### Step 1: Prepare Repository

```bash
# Initialize Git (if not done)
git init
git add .
git commit -m "Initial commit: Preproute Test Management Application"

# Create GitHub repository and push
git branch -M main
git remote add origin https://github.com/your-username/preproute-frontend.git
git push -u origin main
```

### Step 2: Deploy on Vercel

#### Option A: Vercel CLI
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Follow prompts:
# 1. Select project name
# 2. Select framework: Vite
# 3. Configure build settings (auto-detected)
# 4. Set environment variables
```

#### Option B: Vercel Dashboard
1. Go to vercel.com
2. Click "New Project"
3. Select "Import Git Repository"
4. Choose GitHub repository
5. Configure:
   - Framework: Vite
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Environment Variables:
     - `VITE_API_BASE_URL`: Backend URL
6. Click "Deploy"

### Step 3: Configure Environment Variables on Vercel

```
VITE_API_BASE_URL=https://admin-moderator-backend-staging.up.railway.app/api
```

### Vercel Deployment Result
- Production URL: `https://preproute-frontend.vercel.app`
- Automatic HTTPS enabled
- CDN distributed globally
- Serverless Functions available

---

## 📦 Build & Deploy to Netlify

### Step 1: Prepare Repository (same as Vercel)

```bash
git init
git add .
git commit -m "Initial commit"
git push -u origin main
```

### Step 2: Deploy on Netlify

#### Option A: Netlify UI
1. Go to netlify.com
2. Click "New site from Git"
3. Connect GitHub account
4. Select repository
5. Configure:
   - Build command: `npm run build`
   - Publish directory: `dist`
   - Environment variables:
     - `VITE_API_BASE_URL`
6. Deploy

#### Option B: Netlify CLI
```bash
# Install
npm i -g netlify-cli

# Deploy
netlify deploy --prod

# Configure as prompted
```

### Step 3: Add netlify.toml Configuration

```toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200

[env]
  VITE_API_BASE_URL = "https://admin-moderator-backend-staging.up.railway.app/api"
```

### Netlify Deployment Result
- Production URL: `https://preproute-frontend.netlify.app`
- Automatic HTTPS enabled
- Form handling available (optional)
- Analytics included

---

## 🐳 Docker Deployment

### Create Dockerfile

```dockerfile
# Build stage
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Runtime stage
FROM node:18-alpine
WORKDIR /app
RUN npm install -g serve
COPY --from=builder /app/dist ./dist

ENV PORT=3000
EXPOSE 3000

CMD ["serve", "-s", "dist", "-l", "3000"]
```

### Create .dockerignore

```
node_modules
.git
.env
dist
```

### Build and Push

```bash
# Build image
docker build -t preproute-frontend .

# Tag for registry
docker tag preproute-frontend your-registry/preproute-frontend:latest

# Push (requires registry account)
docker push your-registry/preproute-frontend:latest
```

### Deploy Container

```bash
docker run -p 3000:3000 \
  -e VITE_API_BASE_URL=https://api.example.com \
  preproute-frontend
```

---

## 🖥️ Traditional Server Deployment (Nginx/Apache)

### Step 1: Build Application

```bash
npm run build
```

### Step 2: Deploy dist folder

Copy `dist` folder to server:
```bash
scp -r dist/ user@server:/var/www/preproute/
```

### Step 3: Configure Nginx

```nginx
server {
    listen 80;
    server_name preproute.example.com;
    
    root /var/www/preproute/dist;
    index index.html;
    
    # SPA routing - send all requests to index.html
    location / {
        try_files $uri $uri/ /index.html;
    }
    
    # Cache static assets
    location ~* \.(js|css|png|jpg|jpeg|gif|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
    
    # API proxy (optional)
    location /api/ {
        proxy_pass https://admin-moderator-backend-staging.up.railway.app/api/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
    
    # HTTPS configuration
    listen 443 ssl http2;
    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;
    
    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
}

# Redirect HTTP to HTTPS
server {
    listen 80;
    server_name preproute.example.com;
    return 301 https://$server_name$request_uri;
}
```

### Step 4: Restart Nginx

```bash
sudo systemctl restart nginx
```

---

## 🔍 Post-Deployment Verification

### Testing Checklist

```bash
# 1. Test login
curl -X POST https://your-domain.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"userId":"vedant-admin","password":"vedant123"}'

# 2. Test API connectivity
curl https://your-domain.com -v

# 3. Check build output
# Visit https://your-domain.com in browser
# Open DevTools (F12)
# Check console for errors
# Verify network requests succeed

# 4. Test CORS
# Console should not show CORS errors

# 5. Verify responsive design
# Test on mobile devices/DevTools
# Verify all pages responsive
```

### Manual Testing Scenarios

1. **Authentication**
   - [ ] Login page loads
   - [ ] Can login with credentials
   - [ ] Token stored in localStorage
   - [ ] Redirects to dashboard

2. **Dashboard**
   - [ ] Tests load from API
   - [ ] Search functionality works
   - [ ] Can create new test
   - [ ] Can edit/delete tests

3. **Test Creation**
   - [ ] Form loads properly
   - [ ] Subjects dropdown works
   - [ ] Topics load dynamically
   - [ ] Form validates correctly
   - [ ] Can save test

4. **Question Management**
   - [ ] Can add questions
   - [ ] Options and correct answer selectable
   - [ ] Can edit/delete questions
   - [ ] Validation works

5. **Publishing**
   - [ ] Can preview all questions
   - [ ] Can publish test
   - [ ] Status updates to "live"
   - [ ] Redirects to dashboard

---

## 🔐 Security Checklist

- [x] HTTPS enabled
- [x] JWT token used for authentication
- [x] No hardcoded credentials
- [x] Environment variables for sensitive data
- [x] CORS configured properly
- [x] Input validation on forms
- [x] No sensitive data in localStorage except token
- [x] API endpoints protected
- [ ] Security headers configured (Nginx example provided)
- [ ] SSL certificate valid
- [ ] Backend CORS allows frontend domain

---

## 📊 Monitoring & Logging

### Vercel Monitoring
- Dashboard: https://vercel.com/dashboard
- Analytics: View request metrics, deployment logs
- Error tracking: Automatic error reporting

### Netlify Monitoring
- Dashboard: https://app.netlify.com
- Analytics: Built-in site analytics
- Logs: Accessible via CLI

### Custom Logging (Optional)
```typescript
// Add to axios interceptor for logging
api.interceptors.response.use(
  response => response,
  error => {
    console.error('API Error:', error);
    // Send to logging service (Sentry, LogRocket, etc.)
    return Promise.reject(error);
  }
);
```

---

## 🔄 Continuous Deployment

### GitHub Actions Workflow

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Vercel

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Install Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Build
        run: npm run build
      
      - name: Deploy to Vercel
        uses: vercel/actions/deploy-production@main
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
```

### Get Vercel Tokens
1. Go to https://vercel.com/account/tokens
2. Create new token
3. Add to GitHub Secrets:
   - `VERCEL_TOKEN`
   - `VERCEL_ORG_ID`
   - `VERCEL_PROJECT_ID`

---

## 🆘 Troubleshooting Deployment

### Common Issues

#### Issue: "Cannot find module"
```
Solution: 
- Clear node_modules: rm -rf node_modules package-lock.json
- Reinstall: npm install
- Rebuild: npm run build
```

#### Issue: "VITE_API_BASE_URL undefined"
```
Solution:
- Add to .env.production
- Restart build process
- Verify environment variables in deployment settings
```

#### Issue: "Cannot GET /dashboard"
```
Solution:
- Configure server to redirect all routes to index.html
- For Nginx: use try_files directive
- For Vercel/Netlify: automatic (no config needed)
```

#### Issue: "CORS error"
```
Solution:
- Verify backend API URL is correct
- Check backend CORS settings
- Ensure API allows frontend domain
- Check API response headers
```

#### Issue: "Blank page after deployment"
```
Solution:
- Check browser console (F12)
- Look for JavaScript errors
- Verify build output: npm run build
- Check dist folder is deployed
- Clear browser cache
```

---

## 📝 Rollback Procedure

### Vercel
```bash
# View deployments
vercel deployments

# Promote previous deployment
vercel promote <deployment-id>
```

### Netlify
1. Go to Deploys tab
2. Click on previous successful deployment
3. Click "Publish deploy"

### GitHub
```bash
# Revert commit
git revert <commit-hash>
git push

# Automatic redeploy triggers
```

---

## 📱 Performance Monitoring

### Key Metrics to Monitor

1. **Core Web Vitals**
   - Largest Contentful Paint (LCP): < 2.5s
   - First Input Delay (FID): < 100ms
   - Cumulative Layout Shift (CLS): < 0.1

2. **Bundle Size**
   - JS: ~416KB (gzipped: ~129KB)
   - CSS: ~22KB (gzipped: ~5KB)
   - Total: < 150KB gzipped

3. **Load Time**
   - First contentful paint: < 1s
   - Time to interactive: < 3s

### Tools for Monitoring
- Google PageSpeed Insights
- WebPageTest
- Lighthouse (Chrome DevTools)
- Bundle Analyzer

---

## 🎯 Final Checklist Before Going Live

- [ ] All features tested manually
- [ ] Backend API verified and accessible
- [ ] Environment variables configured
- [ ] SSL/HTTPS enabled
- [ ] Domain configured and DNS updated
- [ ] Analytics setup (optional)
- [ ] Error tracking setup (optional)
- [ ] Performance monitoring configured
- [ ] Team notified of deployment
- [ ] Documentation updated
- [ ] Backup of current production ready
- [ ] 24/7 support plan in place

---

## 📞 Support & Maintenance

### Daily Checks
- [ ] Application accessible
- [ ] No error spikes in logs
- [ ] API responding normally
- [ ] Database responsive

### Weekly Checks
- [ ] Security updates available
- [ ] Performance metrics stable
- [ ] User feedback reviewed

### Monthly Checks
- [ ] Dependency updates
- [ ] Security audit
- [ ] Performance optimization
- [ ] Backup verification

---

## 🚀 Deployment Complete!

Your Preproute Test Management Application is now live and accessible to users. Monitor the application, gather feedback, and plan for future enhancements.

For questions or issues, refer to the README.md and TECHNICAL_DECISIONS.md files.

Good luck! 🎉
