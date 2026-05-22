# 🌿 Gau Sukh — Complete Website + Backend

## What's Included

```
gausukh-backend/
├── server.js           ← Node.js backend (zero dependencies)
├── public/
│   └── index.html      ← Full Gau Sukh website
├── data/               ← Auto-created on first run
│   ├── donors.json     ← All donor records
│   └── registrations.json ← All Gau Shala applications
└── README.md
```

---

## ▶️ How to Run (Your Laptop / PC)

**Requirements:** Node.js installed (https://nodejs.org)

```bash
# 1. Go into the folder
cd gausukh-backend

# 2. Start the server
node server.js

# 3. Open in browser
# Website:   http://localhost:3000
# Admin:     http://localhost:3000/admin
```

That's it. No npm install needed — zero dependencies.

---

## 🌐 Admin Panel

Visit: `http://localhost:3000/admin`

- See ALL donor records (name, phone, email, amount, date)
- See ALL Gau Shala registrations
- Export either list as CSV (one click)
- Auto-refreshes when you reload

---

## 💳 UPI Payment Setup

In `public/index.html`, find this line and replace with your real UPI ID:

```javascript
const upiId = 'gausukh@upi'; // ← CHANGE THIS
```

Also add your QR code image in the UPI overlay section:
```html
<div class="upi-qr-placeholder">
  <!-- Replace with: <img src="your-qr.png" width="180" height="180" /> -->
```

---

## 📱 Payment Flow (How It Works)

1. Donor fills form (name, phone, email, amount)
2. Clicks **"Proceed to UPI Payment"**
3. UPI overlay opens → shows QR code + UPI ID + app buttons (GPay, PhonePe, Paytm, BHIM)
4. Donor pays via their UPI app
5. Donor clicks **"I Have Completed the Payment"**
6. Their name **instantly appears** on the Donor Wall
7. Their details are **saved to `data/donors.json`**

---

## 🚀 Deploy Online (Free Options)

### Option A — Railway.app (Recommended, Free)
1. Create account at https://railway.app
2. New Project → Deploy from GitHub (or upload folder)
3. Set start command: `node server.js`
4. Railway gives you a public URL like `https://gausukh.up.railway.app`
5. Update `BACKEND_URL` in index.html to your Railway URL

### Option B — Render.com (Free)
1. Create account at https://render.com
2. New Web Service → connect your code
3. Start command: `node server.js`

### Option C — Your Own Hosting (VPS/cPanel)
1. Upload all files via FTP / SSH
2. Run: `node server.js` (or use PM2 for always-on: `pm2 start server.js`)

---

## 📞 Support

Website and backend built for Gau Sukh — Cow Welfare Initiative, Gujarat.
For any changes, contact your developer.
