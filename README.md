# Fern Portfolio

A personal portfolio with a built-in CMS. All content (hero text, about section, experience timeline, contact details) lives in Firestore and is edited from a password-protected admin dashboard. Updating the site never needs a code change or redeploy.

Built with **Next.js 16**, **React 19**, **Tailwind CSS 4**, **Framer Motion**, **Firebase** and **Cloudinary**.

**Live site:** [fern-portfolio-mauve.vercel.app](https://fern-portfolio-mauve.vercel.app/)

![Initial loader and hero section](src/assets/initial-loader-and-hero-section.gif)

## Features

### Portfolio

- **Animated page loader:** a live progress counter tracks the content as it loads from Firestore, then fades out over the hero's wave background without interrupting the animation.
- **Live wave background:** a canvas animation driven by simplex noise in the hero section.
- **3D tilt "About Me" card:** shows your photo, bio, skills, education and a résumé download.
- **Scroll-animated experience timeline:** each role can include images and videos.
- **Contact section:** a message form that saves to Firestore, plus quick links for WhatsApp, phone, email and LinkedIn.
- **Fully responsive:** works on mobile, tablet and desktop.

| About Me | Experience timeline |
| --- | --- |
| ![About me card animation](src/assets/about-me-card-animation.gif) | ![Professional summary timeline animation](src/assets/professional-summary-timeline-animation.gif) |

![Contact section](src/assets/contact-me-section.png)

<p align="center">
  <img src="src/assets/responsive-design-mobile-scroll.gif" alt="Responsive design on mobile" width="320" />
</p>

### Admin CMS (`/admin`)

- **Secure login:** Firebase Authentication with an email whitelist stored in Firestore. Anyone not on the list is signed out immediately.
- **General:** browser tab title, hero eyebrow, main title and roles.
- **About Me:** name, title, bio, skills, education, profile photo and résumé. Uploads go to Cloudinary.
- **Experience:** add, edit and remove timeline entries with image and video uploads.
- **Contact:** email, phone, WhatsApp, location and social links.
- **Inbox:** read and delete messages sent through the contact form.

| Login | Dashboard |
| --- | --- |
| ![Admin login](src/assets/admin-login-cms.png) | ![Admin dashboard](src/assets/admin-dashboard.png) |

![Switching between admin tabs](src/assets/admin-tabs-switch.gif)

## Tech stack

| Area | Tools |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack), React 19, TypeScript |
| Styling | Tailwind CSS 4 |
| Animation | Framer Motion, simplex-noise (canvas waves) |
| Backend | Firebase Authentication, Cloud Firestore |
| Media | Cloudinary (unsigned uploads) |
| Hosting | Vercel |

## Getting started

### 1. Install dependencies

```bash
npm install
```

### 2. Add environment variables

Create a `.env.local` file in the project root with your Firebase web app config:

```bash
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=

# Optional: the Firebase user ID whose content the site displays
NEXT_PUBLIC_ADMIN_UID=
```

### 3. Set up Firebase

1. Enable **Email/Password** sign-in in Firebase Authentication and create your admin user.
2. In Firestore, create the document `admin/whitelist` with a field `emails` (an array) that contains your admin email.
3. Add Firestore security rules so that anyone can read the portfolio content, only you can write it, and visitors can create (but not read) contact messages.

### 4. Set up Cloudinary

Create an **unsigned upload preset** named `portfolio_preset`. Restrict it to images and videos with a sensible file size limit.

### 5. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the site, and [http://localhost:3000/login](http://localhost:3000/login) to sign in to the admin dashboard.

## Deploying to Vercel

1. Import the GitHub repository into Vercel.
2. Add the same environment variables in **Project → Settings → Environment Variables**.
3. Add your Vercel domain to **Firebase → Authentication → Settings → Authorized domains**. Without it, admin login won't work in production.

## Project structure

```
src/
├── app/
│   ├── page.tsx          # Portfolio home page
│   ├── login/            # Admin login
│   └── admin/            # CMS dashboard and its tabs
├── components/           # Hero, About, Timeline, Contact, PageLoader
│   └── ui/               # Wave background, 3D card, timeline primitives
├── context/              # Auth and page-load state
└── lib/                  # Firebase setup and utilities
```
