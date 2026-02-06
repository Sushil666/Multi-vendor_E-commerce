# 🚀 Deployment Guide - Multi-Vendor E-Shop

This guide walks you through deploying the Multi-Vendor E-Shop to production using Heroku (recommended) or other platforms.

---

## 📋 Pre-Deployment Checklist

- [ ] MongoDB Atlas account created
- [ ] Cloudinary account setup with API credentials
- [ ] Stripe API keys obtained (optional, for payments)
- [ ] SMTP credentials for email notifications
- [ ] Heroku account (or alternative hosting)
- [ ] Git repository initialized

---

## 1️⃣ MongoDB Atlas Setup

### Step 1: Create MongoDB Atlas Account
1. Visit [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
2. Sign up for a free account
3. Create a new project
4. Create a cluster (M0 free tier recommended for testing)

### Step 2: Create Database User
1. Go to **Database Access** → **Add New Database User**
2. Create a username and strong password
3. Assign role: **Atlas Admin** (or custom role with read/write)
4. Note your credentials

### Step 3: Get Connection String
1. Go to **Clusters** → **Connect**
2. Choose **Drivers** → **Node.js**
3. Copy the connection string
4. Replace `<password>` with your database user password
5. Replace `myFirstDatabase` with your database name

**Example:**
```
mongodb+srv://username:password@cluster0.mongodb.net/eshop?retryWrites=true&w=majority
```

---

## 2️⃣ Cloudinary Setup

### Step 1: Create Cloudinary Account
1. Visit [cloudinary.com](https://cloudinary.com/)
2. Sign up for free account
3. Go to **Dashboard**
4. Copy your credentials:
   - **Cloud Name**
   - **API Key**
   - **API Secret**

⚠️ **Keep API Secret private** — Never commit to git

---

## 3️⃣ Environment Variables Configuration

### Backend (backend/config/.env)
```dotenv
# Server
PORT=5000
NODE_ENV=production

# Frontend URL
FRONTEND_URL=https://yourdomain.com

# MongoDB
DB_URL=mongodb+srv://username:password@cluster0.mongodb.net/eshop?retryWrites=true&w=majority

# JWT Secret (use a strong random value)
JWT_SECRET=your_super_long_random_secret_key_min_32_chars

# Stripe (optional)
STRIPE_SECRET_KEY=sk_live_xxxxx

# SMTP (for email notifications)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password

# Cloudinary
CLOUDINARY_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

### Socket Server (.env in root socket folder)
```dotenv
PORT=4000
FRONTEND_URL=https://yourdomain.com
```

### Frontend API Configuration
Update `frontend/src/index.js` or create `.env.production`:
```
REACT_APP_API_URL=https://api.yourdomain.com
REACT_APP_SOCKET_URL=https://socket.yourdomain.com
```

---

## 4️⃣ Local Testing Before Deployment

### Test Frontend Build
```bash
cd frontend
npm install
npm run build
```

Expected output: `frontend/build/` folder with optimized assets

### Test Backend with Frontend
```bash
cd backend
npm install
NODE_ENV=production npm start
```

Visit `http://localhost:5000` — Should load the React app

---

## 5️⃣ Deployment to Heroku

### Prerequisites
- [Heroku CLI](https://devcenter.heroku.com/articles/heroku-cli) installed
- Git initialized: `git init`

### Step 1: Prepare Git Repository
```bash
cd /path/to/Multi_vondor_E_shop-part-5
git init
git add .
git commit -m "Initial commit - ready for deployment"
```

### Step 2: Create Heroku App
```bash
heroku login
heroku create your-app-name
```

### Step 3: Set Environment Variables
```bash
heroku config:set \
  NODE_ENV=production \
  PORT=5000 \
  DB_URL="mongodb+srv://username:password@..." \
  JWT_SECRET="your_secret_key" \
  FRONTEND_URL="https://your-app-name.herokuapp.com" \
  CLOUDINARY_NAME="your_name" \
  CLOUDINARY_API_KEY="your_key" \
  CLOUDINARY_API_SECRET="your_secret" \
  STRIPE_SECRET_KEY="sk_live_..." \
  SMTP_HOST="smtp.gmail.com" \
  SMTP_PORT="587" \
  SMTP_USER="your_email" \
  SMTP_PASS="your_password"
```

### Step 4: Deploy
```bash
git push heroku main
# Or if using master branch:
git push heroku master
```

### Step 5: Check Logs
```bash
heroku logs --tail
```

---

## 6️⃣ Deployment to Other Platforms

### AWS/DigitalOcean/Linode
1. Create an Ubuntu 22.04 server
2. Install Node.js 18+
3. Clone your repository
4. Install PM2 for process management:
   ```bash
   npm install -g pm2
   ```
5. Create `ecosystem.config.js`:
   ```javascript
   module.exports = {
     apps: [{
       name: 'eshop-backend',
       script: './backend/server.js',
       env: { NODE_ENV: 'production' },
       instances: 'max',
       exec_mode: 'cluster'
     }]
   };
   ```
6. Start with PM2:
   ```bash
   pm2 start ecosystem.config.js
   pm2 save
   pm2 startup
   ```

### Docker Deployment
Create `Dockerfile` in project root:
```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY backend/package*.json ./backend/
RUN cd backend && npm ci --production

COPY frontend/build ./frontend/build

COPY backend ./backend

ENV NODE_ENV=production
EXPOSE 5000

CMD ["npm", "--prefix", "backend", "start"]
```

Build and run:
```bash
docker build -t eshop .
docker run -p 5000:5000 --env-file .env eshop
```

---

## 7️⃣ Post-Deployment Checklist

### Verify Setup
- [ ] Frontend loads at `https://yourdomain.com`
- [ ] API calls work: Test signup/login
- [ ] Cloudinary uploads work: Upload product image
- [ ] Database is connected: Create test product
- [ ] Email notifications sent on order
- [ ] Socket.io real-time features work

### Monitor Health
```bash
# Heroku
heroku logs --tail

# PM2
pm2 logs

# Docker
docker logs container_id
```

### Security
- [ ] Remove local `.env` file before committing
- [ ] `.gitignore` includes:
  ```
  node_modules/
  backend/config/.env
  frontend/.env.local
  frontend/build/
  ```
- [ ] Set `NODE_ENV=production` in deployment
- [ ] Use HTTPS (auto on Heroku)
- [ ] Update FRONTEND_URL in backend .env

### Performance
- [ ] Enable GZIP compression in Express (add middleware):
  ```javascript
  const compression = require('compression');
  app.use(compression());
  ```
- [ ] Use CDN for static assets
- [ ] Enable MongoDB connection pooling
- [ ] Configure rate limiting (already added)

---

## 8️⃣ Troubleshooting

### "Cannot find module" errors
```bash
# Reinstall dependencies
npm install
npm ci  # Use ci for production
```

### MongoDB Connection Timeout
- Check IP whitelist in MongoDB Atlas
- Ensure connection string is correct
- Verify DB_URL doesn't have special characters (URL encode if needed)

### Cloudinary Upload Fails
- Verify API credentials are correct
- Check `.env` for typos in `CLOUDINARY_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`

### CORS Errors
- Update `FRONTEND_URL` in backend `.env` to match deployment domain
- Example: `FRONTEND_URL=https://my-eshop.herokuapp.com`

### Out of Memory
- Increase Heroku dyno size: `heroku dyno:upgrade standard-1x`
- Or optimize Node.js with: `NODE_OPTIONS="--max-old-space-size=512"`

---

## 9️⃣ Scaling & Maintenance

### Database Backups
```bash
# MongoDB Atlas automatic backups (enabled by default)
# Manual backup:
mongodump --uri="mongodb+srv://..." --out=./backup
```

### Monitor Logs
```bash
# Real-time logs
heroku logs --tail

# Specific app
heroku logs --app your-app-name
```

### Update Dependencies
```bash
# Check for updates
npm outdated

# Update safely
npm update
npm audit fix
```

---

## 🆘 Support & Resources

- **Heroku Docs:** https://devcenter.heroku.com/
- **MongoDB Atlas:** https://docs.atlas.mongodb.com/
- **Cloudinary:** https://cloudinary.com/documentation
- **Express Security:** https://expressjs.com/en/advanced/best-practice-security.html

---

**Last Updated:** February 6, 2026
**Status:** ✅ Production Ready
