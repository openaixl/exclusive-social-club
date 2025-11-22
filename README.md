# Exclusive Social Club

An AI-powered exclusive social club platform for curated events and meaningful connections. Built with Next.js 14, TypeScript, Prisma, and Stripe.

## 🚀 Features

- **Application-Based Membership** - Curated vetting process with payment gateway
- **TikTok OAuth Integration** - Seamless authentication for your TikTok followers
- **Admin Dashboard** - Review and approve applications with detailed insights
- **Event Management** - Create and manage exclusive events with RSVP system
- **Stripe Payments** - Secure payment processing for applications and events
- **Premium Tiers** - VIP membership with exclusive benefits
- **PostgreSQL Database** - Robust data persistence with Prisma ORM

## 🏗️ Tech Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes, Prisma ORM
- **Database**: PostgreSQL
- **Authentication**: NextAuth.js with TikTok Provider
- **Payments**: Stripe
- **UI Components**: React Hot Toast, Heroicons

## 📋 Prerequisites

Before you begin, ensure you have:

- Node.js 18+ installed
- PostgreSQL database (local or cloud)
- Stripe account (get API keys from Stripe Dashboard)
- TikTok Developer account (get credentials from TikTok for Developers)

## 🛠️ Installation

### 1. Install dependencies

```bash
npm install
```

### 2. Set up environment variables

Copy and edit `.env.local`:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/exclusive_social_club"
NEXTAUTH_SECRET="your-secret-key"
NEXTAUTH_URL="http://localhost:3000"
TIKTOK_CLIENT_ID="your-tiktok-client-id"
TIKTOK_CLIENT_SECRET="your-tiktok-client-secret"
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_test_..."
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."
```

### 3. Set up the database

```bash
npx prisma generate
npx prisma db push
```

### 4. Run development server

```bash
npm run dev
```

Open http://localhost:3000

## 🎯 Key Features

### Application System
- Submit applications with motivations and interests
- $25 application fee via Stripe
- Admin review with scoring

### Admin Dashboard
- Review pending applications
- Score applications 1-10
- Approve, reject, or waitlist

### Event Management
- Create exclusive events
- RSVP system with capacity limits
- VIP-only events

## 🚀 Deployment

Deploy to Vercel and use a PostgreSQL provider like Supabase, Railway, or Neon.

---

**Built for creating meaningful connections**
