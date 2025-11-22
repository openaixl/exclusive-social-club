# Setup Guide - Exclusive Social Club

## Quick Start Checklist

- [ ] Install dependencies
- [ ] Set up PostgreSQL database
- [ ] Configure environment variables
- [ ] Set up TikTok OAuth
- [ ] Set up Stripe
- [ ] Run database migrations
- [ ] Create admin user
- [ ] Test the application

## Detailed Setup Instructions

### 1. Database Setup

#### Option A: Local PostgreSQL

Install PostgreSQL:
```bash
# macOS
brew install postgresql
brew services start postgresql

# Ubuntu/Debian
sudo apt-get install postgresql
sudo service postgresql start
```

Create database:
```bash
createdb exclusive_social_club
```

#### Option B: Cloud Database (Recommended)

**Supabase** (Free tier available):
1. Go to https://supabase.com
2. Create new project
3. Copy the database URL from Settings > Database
4. Use this URL in `.env.local`

**Railway**:
1. Go to https://railway.app
2. Create new PostgreSQL database
3. Copy connection string

### 2. Environment Variables Setup

Create `.env.local`:
```bash
cp .env.example .env.local
```

Fill in each variable:

#### Database URL
```env
DATABASE_URL="postgresql://user:password@host:5432/database_name"
```

#### NextAuth Secret
Generate a random secret:
```bash
openssl rand -base64 32
```
Copy the output to `NEXTAUTH_SECRET`

#### TikTok OAuth (See section 3 below)
#### Stripe (See section 4 below)

### 3. TikTok OAuth Configuration

**Step 1**: Create TikTok Developer Account
- Go to https://developers.tiktok.com/
- Sign in with your TikTok account
- Complete developer registration

**Step 2**: Create an App
- Click "Manage Apps" > "Create an App"
- Fill in app details:
  - App Name: "Exclusive Social Club"
  - App Type: "Web"

**Step 3**: Configure OAuth
- Add Product: "Login Kit"
- Redirect URI: `http://localhost:3000/api/auth/callback/tiktok`
- For production: `https://yourdomain.com/api/auth/callback/tiktok`
- Scopes: `user.info.basic`

**Step 4**: Get Credentials
- Copy Client Key → `TIKTOK_CLIENT_ID`
- Copy Client Secret → `TIKTOK_CLIENT_SECRET`

### 4. Stripe Configuration

**Step 1**: Create Stripe Account
- Go to https://stripe.com
- Create account or sign in

**Step 2**: Get API Keys
- Go to Developers > API Keys
- Copy Publishable key → `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
- Copy Secret key → `STRIPE_SECRET_KEY`

**Step 3**: Set up Webhooks (Local Development)

Install Stripe CLI:
```bash
# macOS
brew install stripe/stripe-cli/stripe

# Windows
scoop install stripe

# Linux
wget https://github.com/stripe/stripe-cli/releases/download/v1.17.0/stripe_1.17.0_linux_x86_64.tar.gz
```

Login and forward webhooks:
```bash
stripe login
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

Copy the webhook secret from output → `STRIPE_WEBHOOK_SECRET`

**Step 4**: Configure Webhook Events
In Stripe Dashboard > Webhooks, listen for:
- `checkout.session.completed`
- `payment_intent.succeeded`
- `payment_intent.payment_failed`

### 5. Database Initialization

Generate Prisma client:
```bash
npx prisma generate
```

Push schema to database:
```bash
npx prisma db push
```

Verify database:
```bash
npx prisma studio
```

This opens a GUI at http://localhost:5555 to view your database.

### 6. Create Admin User

**Option 1**: Via Prisma Studio
1. Run `npx prisma studio`
2. Open http://localhost:5555
3. Click on "User" table
4. Add new user:
   - email: your-email@example.com
   - role: ADMIN
   - applicationStatus: APPROVED

**Option 2**: Via SQL
```sql
INSERT INTO "User" (id, email, role, "applicationStatus", "createdAt", "updatedAt")
VALUES (
  gen_random_uuid(),
  'admin@example.com',
  'ADMIN',
  'APPROVED',
  NOW(),
  NOW()
);
```

### 7. Run the Application

Start development server:
```bash
npm run dev
```

Open http://localhost:3000

### 8. Testing

**Test User Flow**:
1. Visit http://localhost:3000
2. Click "Apply Now"
3. Sign in with TikTok
4. Fill out application form
5. Test Stripe payment (use test card: 4242 4242 4242 4242)

**Test Admin Flow**:
1. Sign in with admin account
2. Go to http://localhost:3000/admin
3. Review applications
4. Approve/reject applications

### 9. Production Deployment

**Vercel Deployment**:
1. Push code to GitHub
2. Import to Vercel
3. Add environment variables
4. Deploy

**Environment Variables for Production**:
- Update `NEXTAUTH_URL` to your domain
- Update `NEXT_PUBLIC_APP_URL` to your domain
- Use production Stripe keys
- Update TikTok OAuth redirect URIs

## Common Issues & Solutions

### Issue: Prisma Client Not Generated
```bash
npx prisma generate
```

### Issue: Database Connection Failed
- Check PostgreSQL is running
- Verify DATABASE_URL format
- Test connection with `npx prisma db pull`

### Issue: TikTok OAuth Not Working
- Verify redirect URI matches exactly
- Check Client ID and Secret
- Ensure TikTok app is in "Live" mode

### Issue: Stripe Webhook Not Receiving Events
- Check webhook secret is correct
- Verify Stripe CLI is running
- Check endpoint URL is accessible

## Next Steps

1. Customize branding and colors
2. Add email notifications
3. Set up custom domain
4. Configure CDN for images
5. Add analytics
6. Set up monitoring

## Support

For issues, check:
- Prisma docs: https://www.prisma.io/docs
- NextAuth docs: https://next-auth.js.org
- Stripe docs: https://stripe.com/docs
- Next.js docs: https://nextjs.org/docs
