# 🚀 Vercel Deployment Guide - Multi-Vendor E-Shop

This guide covers deploying the React frontend to Vercel and the Node.js backend to a complementary service (Railway, Heroku, or similar).

---

## 📋 Architecture Overview

```
┌─────────────────────────────────────────┐
│        Frontend (Vercel)                │
│  Multi-Vendor E-Shop React App          │
└────────────┬────────────────────────────┘
             │ API calls to
             ▼
┌─────────────────────────────────────────┐
│     Backend (Railway/Heroku)            │
│  Node.js + Express + MongoDB            │
└────────────┬────────────────────────────┘
             │ Real-time socket
             ▼
┌─────────────────────────────────────────┐
│   Socket Server (Railway/Heroku)        │
│  Socket.io for chat & notifications     │
└─────────────────────────────────────────┘
```

---

## ✅ Pre-Deployment Checklist

- [ ] Vercel account created (https://vercel.com)
- [ ] Backend deployed to Railway/Heroku with `.env` configured
- [ ] MongoDB Atlas connection string (from backend setup)
- [ ] Cloudinary credentials (from backend setup)
- [ ] Git repository prepared
- [ ] Environment variables documented

---

## 1️⃣ Deploy Backend First (Railway or Heroku)

### Option A: Railway (Recommended for Vercel users)

1. **Create Railway Account** → https://railway.app
2. **Connect GitHub repository**
3. **Create new project** → Select "Deploy from GitHub repo"
4. **Choose backend folder** → `/backend`
5. **Set environment variables:**
   ```
   NODE_ENV=production
   PORT=5000
   DB_URL=mongodb+srv://user:pass@cluster0.mongodb.net/eshop
   JWT_SECRET=your_long_secret
   FRONTEND_URL=https://your-frontend.vercel.app
   CLOUDINARY_NAME=your_name
   CLOUDINARY_API_KEY=your_key
   CLOUDINARY_API_SECRET=your_secret
   STRIPE_SECRET_KEY=sk_live_xxx
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=your_email
   SMTP_PASS=your_password
   ```
6. **Deploy** — Railway auto-deploys on git push

**Result:** Backend runs at `https://your-app.up.railway.app`

### Option B: Heroku

Follow the **Heroku section** in [DEPLOYMENT.md](./DEPLOYMENT.md)

**Result:** Backend runs at `https://your-app.herokuapp.com`

---

## 2️⃣ Deploy Socket Server (Same as Backend)

Create a separate Railway/Heroku app for socket server:

### Environment Variables
```
NODE_ENV=production
PORT=4000
FRONTEND_URL=https://your-frontend.vercel.app
```

**Result:** Socket server at `https://socket-app.up.railway.app`

---

## 3️⃣ Deploy Frontend to Vercel

### Step 1: Install Vercel CLI
```bash
npm install -g vercel
```

### Step 2: Initialize Git & Commit
```bash
cd Multi_vondor_E_shop-part-5
git init
git add .
git commit -m "Ready for Vercel deployment"
```

### Step 3: Connect GitHub (Recommended)
1. Push repository to GitHub
2. Visit https://vercel.com/new
3. Import your GitHub repository
4. Select root directory or specify `./frontend`
5. Skip build step (Vercel will auto-detect)

### Step 4: Configure Build & Environment

In **Vercel Dashboard → Project Settings:**

**Build Settings:**
- **Build Command:** `npm run build`
- **Output Directory:** `build`
- **Install Command:** `npm install`

**Environment Variables:**
Add these in Vercel dashboard:
```
REACT_APP_API_URL=https://your-backend.up.railway.app/api/v2
REACT_APP_SOCKET_URL=https://socket-app.up.railway.app
```

### Step 5: Deploy
```bash
# Using Vercel CLI
vercel --prod

# Or push to GitHub and Vercel auto-deploys
git push origin main
```

**Result:** Frontend runs at `https://your-project.vercel.app`

---

## 4️⃣ Update Frontend API Base URL

### Option A: Environment Variables (Recommended)

Create `frontend/.env.production`:
```
REACT_APP_API_URL=https://your-backend.up.railway.app/api/v2
REACT_APP_SOCKET_URL=https://socket-app.up.railway.app
```

Update API calls in `frontend/src/redux/actions/`:
```javascript
// Example: user.js
const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || "http://localhost:5000/api/v2",
  withCredentials: true,
});
```

### Option B: Update package.json proxy
```json
{
  "proxy": "https://your-backend.up.railway.app"
}
```

⚠️ **Note:** This won't work with Vercel. Use environment variables instead.

---

## 5️⃣ Configure Vercel Deployment Files

### vercel.json (Already Created)
The project includes `vercel.json` with:
- Build command for frontend
- SPA routing (all routes → index.html)
- Cache headers for static assets
- Environment variable definitions

### .env.example Files
Already created:
- `backend/config/.env.example` — Backend env template
- `socket/.env.example` — Socket server env template
- Create `frontend/.env.example`:

```
REACT_APP_API_URL=http://localhost:5000/api/v2
REACT_APP_SOCKET_URL=http://localhost:4000
```

---

## 6️⃣ Post-Deployment Testing

### Test Frontend
```
https://your-project.vercel.app
```
Check:
- [ ] Page loads
- [ ] All images display
- [ ] Navigation works

### Test Backend Connectivity
```bash
curl https://your-backend.up.railway.app/test
# Should respond: "Hello World!"
```

### Test API Calls
1. Open browser DevTools (F12)
2. Go to Console
3. Sign up / Log in
4. Check Network tab for successful API responses

### Test Socket Connection
1. Open two browser windows
2. Log in with different accounts
3. Send a message
4. Verify real-time message appears in other window

---

## 7️⃣ Custom Domain Setup

### Using Custom Domain with Vercel

1. **Buy domain** (Namecheap, GoDaddy, etc.)
2. **Add to Vercel:**
   - Vercel Dashboard → Project Settings → Domains
   - Add your domain
   - Vercel provides DNS records
3. **Update DNS:**
   - Go to domain registrar
   - Add Vercel's DNS records
   - Wait 24-48 hours for propagation

### Update FRONTEND_URL in Backend
After adding custom domain, update backend `.env`:
```
FRONTEND_URL=https://yourdomain.com
```

---

## 8️⃣ HTTPS & SSL

✅ **Vercel:** Auto SSL certificate (free)
✅ **Railway/Heroku:** Auto SSL certificate (free)

No additional setup needed!

---

## 9️⃣ Performance Optimization for Vercel

### Frontend Optimizations

1. **Image Optimization**
   ```bash
   npm install next/image
   ```
   Or use Cloudinary Image Transformation API

2. **Code Splitting**
   ```javascript
   import React, { lazy, Suspense } from 'react';
   const AdminDashboard = lazy(() => import('./AdminDashboard'));
   
   <Suspense fallback={<Loading />}>
     <AdminDashboard />
   </Suspense>
   ```

3. **Lazy Load Routes**
   Update `frontend/src/routes/Routes.js`:
   ```javascript
   import { lazy, Suspense } from 'react';
   const HomePage = lazy(() => import('../pages/HomePage'));
   // ... other routes
   ```

4. **Minify & Bundle**
   - `npm run build` automatically minifies
   - Vercel handles optimization

### Backend Optimizations

1. **Database Connection Pooling**
   MongoDB Atlas handles this automatically

2. **Enable Compression**
   ```bash
   npm install compression
   ```
   In `backend/server.js`:
   ```javascript
   const compression = require('compression');
   app.use(compression());
   ```

3. **Optimize Images on Upload**
   Cloudinary auto-optimizes on upload

---

## 🔟 Environment Variables Summary

### Vercel Dashboard

Navigate to **Settings → Environment Variables** and add:

| Variable | Value | Example |
|----------|-------|---------|
| `REACT_APP_API_URL` | Backend API URL | `https://api.yourdomain.com/api/v2` |
| `REACT_APP_SOCKET_URL` | Socket server URL | `https://socket.yourdomain.com` |

### Railway/Heroku Backend

| Variable | Value |
|----------|-------|
| `NODE_ENV` | `production` |
| `PORT` | `5000` |
| `FRONTEND_URL` | `https://yourdomain.vercel.app` |
| `DB_URL` | MongoDB Atlas connection |
| `JWT_SECRET` | Long random string |
| `CLOUDINARY_*` | Cloudinary credentials |
| `STRIPE_SECRET_KEY` | Stripe live key |
| `SMTP_*` | Email credentials |

---

## 1️⃣1️⃣ Troubleshooting

### "Cannot GET /" on Vercel
- Check `vercel.json` has SPA routing rules
- Verify `package.json` build command is correct
- Frontend build must be in `build/` folder

### API Calls Failing (CORS error)
- Backend `FRONTEND_URL` env must match your Vercel domain
- Include `/api/v2` in API URL in frontend `.env`
- Example: `REACT_APP_API_URL=https://backend.railway.app/api/v2`

### Socket Connection Not Working
- Backend must include `FRONTEND_URL` in cors config
- Frontend socket client URL must match backend domain
- Check backend socket logs: `railway logs` or `heroku logs`

### Cloudinary Images Not Showing
- Verify `CLOUDINARY_API_KEY` is correct in backend
- Check multer.js uses correct folder path
- Images may take time to propagate on CDN

### Database Connection Timeout
- Check MongoDB Atlas IP whitelist includes Railway/Heroku IP
- Or use "Allow from anywhere" (0.0.0.0/0) for development

---

## 1️⃣2️⃣ Deployment Checklist

- [ ] Backend deployed to Railway/Heroku
- [ ] Socket server deployed separately
- [ ] Backend environment variables set
- [ ] MongoDB Atlas connection verified
- [ ] Cloudinary credentials working
- [ ] Frontend pushed to GitHub
- [ ] Vercel project created from GitHub
- [ ] Environment variables set in Vercel
- [ ] Frontend build successful
- [ ] Frontend loads at Vercel domain
- [ ] API calls work from frontend
- [ ] Socket connection works
- [ ] Images upload and display via Cloudinary
- [ ] Authentication (signup/login) works
- [ ] Email notifications sent
- [ ] All routes accessible

---

## 1️⃣3️⃣ Monitoring & Logs

### Vercel Logs
```bash
# Real-time logs
vercel logs

# Or via dashboard:
# Vercel Dashboard → Project → Deployments → Logs
```

### Railway Logs
```bash
railway logs --service backend
railway logs --service socket
```

### View Analytics
- Vercel Dashboard → Analytics
- Monitor page load times, edge requests

---

## 🆘 Support & Resources

- **Vercel Docs:** https://vercel.com/docs
- **Railway Docs:** https://docs.railway.app
- **MongoDB Atlas:** https://docs.atlas.mongodb.com
- **Cloudinary:** https://cloudinary.com/documentation

---

**Last Updated:** February 6, 2026
**Status:** ✅ Ready for Vercel + Railway/Heroku Deployment
