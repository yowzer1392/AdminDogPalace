# 🐾 The Dog Palace – Sistema de Citas

Real-time booking system built with Next.js + Firebase, deployed free on Vercel.

---

## 📺 What's included

| URL | Purpose |
|-----|---------|
| `/` | Homepage with links to all views |
| `/display` | **Live screen board** — show this on your TV/monitor at the business |
| `/admin` | **Admin panel** — for your virtual assistant to manage everything |
| `/book` | **Customer form** — embed on your website or share the link |

---

## 🚀 Setup (takes ~20 minutes)

### STEP 1 — Create a Firebase project (free)

1. Go to **console.firebase.google.com**
2. Click **Add project** → name it `dogpalace-booking` → Continue
3. Disable Google Analytics (not needed) → **Create project**

### STEP 2 — Set up Firestore database

1. In Firebase console → **Build → Firestore Database**
2. Click **Create database**
3. Select **Start in production mode** → choose a location (us-central1)
4. Click **Enable**

### STEP 3 — Set Firestore security rules

In Firestore → **Rules** tab, paste this and click **Publish**:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Public can only CREATE requests (not read/edit/delete)
    match /requests/{id} {
      allow create: if true;
      allow read, update, delete: if false;
    }
    // Appointments are fully protected (only server-side access)
    match /appointments/{id} {
      allow read, write: if false;
    }
  }
}
```

### STEP 4 — Get your Firebase config keys

1. In Firebase console → Project Settings (gear icon) → **General tab**
2. Scroll to **Your apps** → click **</>** (web) → Register app → name it `dogpalace-web`
3. Copy the `firebaseConfig` object — you'll need these values

### STEP 5 — Get Firebase Admin (service account) keys

1. Firebase console → Project Settings → **Service accounts tab**
2. Click **Generate new private key** → confirm → a JSON file downloads
3. Open the JSON file — you'll need `project_id`, `client_email`, and `private_key`

### STEP 6 — Deploy to Vercel (free)

1. Go to **github.com** → create a new repository → upload this entire folder
2. Go to **vercel.com** → sign up free → **New Project** → import your GitHub repo
3. Before deploying, click **Environment Variables** and add ALL of these:

```
NEXT_PUBLIC_FIREBASE_API_KEY         = (from firebaseConfig.apiKey)
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN     = (from firebaseConfig.authDomain)
NEXT_PUBLIC_FIREBASE_PROJECT_ID      = (from firebaseConfig.projectId)
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET  = (from firebaseConfig.storageBucket)
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID = (from firebaseConfig.messagingSenderId)
NEXT_PUBLIC_FIREBASE_APP_ID          = (from firebaseConfig.appId)

FIREBASE_ADMIN_PROJECT_ID            = (project_id from JSON file)
FIREBASE_ADMIN_CLIENT_EMAIL          = (client_email from JSON file)
FIREBASE_ADMIN_PRIVATE_KEY           = (private_key from JSON file — include the full string with \n)

ADMIN_SECRET                         = (choose a password for your virtual assistant)
```

4. Click **Deploy** — your site will be live in ~2 minutes!

---

## 📺 Setting up the display screen

1. Open a browser on your business TV/monitor
2. Go to `your-site.vercel.app/display`
3. Press **F11** for fullscreen
4. The screen auto-refreshes in real time — no need to reload manually

**Tip:** You can bookmark it on any device (iPad, TV browser, etc.)

---

## 🔐 Giving your virtual assistant access

1. Share the URL: `your-site.vercel.app/admin`
2. Tell them the password you set in `ADMIN_SECRET`
3. They can:
   - ➕ Add new appointments
   - ✏️ Edit existing ones
   - ✅ Update statuses (confirmed → completed → etc.)
   - 📬 View and process booking requests from customers
   - 🗑️ Cancel/delete appointments

---

## 📋 Embedding the booking form on your website

Add this `<iframe>` anywhere on your existing website:

```html
<iframe
  src="https://your-site.vercel.app/book"
  width="100%"
  height="900"
  frameborder="0"
  style="border-radius: 16px; overflow: hidden;"
  title="Solicitar cita - The Dog Palace"
></iframe>
```

Or just share the direct link: `your-site.vercel.app/book`

---

## 🔄 How real-time works

- The display board and admin panel use **Firebase Firestore's real-time listeners**
- When your VA adds/edits an appointment, it appears on the display screen **instantly**
- No page refresh needed — it's like a live dashboard

---

## 📁 Project structure

```
dogpalace-booking/
├── app/
│   ├── display/page.tsx    ← 📺 Live display board
│   ├── admin/page.tsx      ← 🔐 Admin panel
│   ├── book/page.tsx       ← 📋 Customer form
│   └── api/
│       ├── auth/route.ts   ← Login validation
│       ├── appointments/   ← CRUD for appointments
│       └── requests/       ← CRUD for booking requests
├── lib/
│   ├── firebase.ts         ← Firebase client config
│   ├── firebase-admin.ts   ← Firebase server config
│   └── types.ts            ← Shared types & constants
└── .env.local.example      ← Copy this to .env.local with your keys
```

---

## ❓ Support

If you need help with setup, share this README with a developer or
open a chat — the setup is the same for any Next.js + Firebase project.
