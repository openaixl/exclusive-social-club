# Features Documentation

## Platform Overview

The Exclusive Social Club is a comprehensive platform for managing an application-based community with premium events and member vetting.

## Core Features

### 1. Authentication & User Management

**TikTok OAuth Integration**
- Seamless sign-in with TikTok account
- Automatic profile import (name, avatar, follower count)
- Secure session management with NextAuth.js

**User Roles**:
- `APPLICANT` - New users who have submitted an application
- `MEMBER` - Approved members with full access
- `VIP` - Premium members with exclusive benefits
- `ADMIN` - Platform administrators

**User Profile Fields**:
- Basic info (name, email, age, gender, location)
- TikTok data (username, follower count)
- Interests and bio
- Membership status and tier

### 2. Application System

**Application Flow**:
1. User signs in with TikTok
2. Fills out application form with:
   - Why they want to join (min 50 chars)
   - Interests (select from predefined list)
   - Expectations from the club (min 50 chars)
3. Submits application
4. Redirected to Stripe checkout ($25 fee)
5. Application enters review queue

**Application Statuses**:
- `PENDING` - Just submitted, awaiting review
- `UNDER_REVIEW` - Being reviewed by admin
- `APPROVED` - Accepted, user becomes MEMBER
- `REJECTED` - Declined
- `WAITLISTED` - On waiting list

### 3. Admin Dashboard

**Application Review Interface**:
- View all pending applications in one place
- See applicant details:
  - TikTok profile and follower count
  - Personal information
  - Application responses
- Score applications 1-10
- Add review notes
- Approve, reject, or waitlist with one click

**Admin Stats**:
- Pending applications count
- Approved applications count
- Rejected applications count
- Total members
- Total events

### 4. Event Management

**Event Creation** (Admin only):
- Title and description
- Event type (Meetup, Party, Dinner, Activity, Exclusive, Online)
- Date and time
- Location (physical or virtual)
- Capacity limits
- VIP-only events
- Ticket pricing
- Approval-required RSVPs

**Event Features**:
- Automatic attendee counting
- RSVP system with status tracking
- Guest count support
- Event tags and categorization
- Image upload

**RSVP Statuses**:
- `PENDING` - Awaiting approval
- `CONFIRMED` - Confirmed attendance
- `DECLINED` - User declined
- `CANCELLED` - User cancelled
- `WAITLISTED` - On waitlist

### 5. Payment Processing

**Stripe Integration**:
- Secure checkout sessions
- Multiple payment types:
  - Application fee ($25)
  - Premium membership ($19.99/month)
  - Event tickets (variable pricing)
  - Premium upgrades
- Webhook handling for payment events
- Automatic payment tracking

**Payment Statuses**:
- `PENDING` - Payment initiated
- `PROCESSING` - Being processed
- `COMPLETED` - Successful
- `FAILED` - Failed
- `REFUNDED` - Refunded

### 6. Member Dashboard

**Dashboard Features**:
- Application status banner
- Membership tier display
- Events RSVP'd count
- Upcoming events list
- My events (confirmed RSVPs)
- Quick access to apply

## API Endpoints

### Applications

**POST** `/api/applications`
- Submit new application
- Body: `{ whyJoin, interests[], expectations }`
- Returns: Application object

**GET** `/api/applications`
- Get user's applications
- Returns: Array of applications

**POST** `/api/applications/[id]/review`
- Review an application (Admin only)
- Body: `{ status, reviewNotes?, score? }`
- Returns: Updated application

### Events

**GET** `/api/events`
- Get all published events
- Query params: `type`, `upcoming`
- Returns: Array of events with creator info

**POST** `/api/events`
- Create new event (Admin only)
- Body: Event data
- Returns: Created event

**POST** `/api/events/[id]/rsvp`
- RSVP to an event
- Body: `{ guestCount?, notes? }`
- Returns: RSVP object

**DELETE** `/api/events/[id]/rsvp`
- Cancel RSVP
- Returns: Success message

### Payments

**POST** `/api/payments/create-checkout`
- Create Stripe checkout session
- Body: `{ type, eventId? }`
- Returns: `{ sessionId, url }`

**POST** `/api/webhooks/stripe`
- Stripe webhook handler
- Handles: checkout.session.completed, payment_intent.succeeded/failed
- Returns: `{ received: true }`

## Database Schema

### User Table
- Authentication fields (email, password, OAuth tokens)
- Profile fields (name, bio, age, gender, location)
- TikTok integration (tiktokId, username, followerCount)
- Membership (role, isPremium, premiumUntil)
- Application status

### Application Table
- Application responses (whyJoin, interests, expectations)
- Review data (status, reviewedBy, reviewNotes, score)
- Payment tracking (hasPaid, paymentId)
- Timestamps

### Event Table
- Event details (title, description, type)
- Schedule (startTime, endTime)
- Location (physical or virtual)
- Capacity (maxAttendees, currentAttendees)
- Access control (requiresVIP, requiresApproval)
- Pricing

### EventRSVP Table
- Event and user references
- RSVP status
- Guest count
- Payment info
- Check-in tracking

### Payment Table
- Payment details (type, status, amount)
- Stripe integration (sessionId, paymentIntentId)
- Metadata
- Refund tracking

## User Journeys

### New User Journey

1. **Discovery**: User finds link in TikTok bio
2. **Landing**: Visits beautiful landing page explaining the club
3. **Sign In**: Clicks "Apply Now" → Signs in with TikTok
4. **Application**: Fills out detailed application form
5. **Payment**: Pays $25 application fee via Stripe
6. **Waiting**: Application enters review queue
7. **Approval**: Admin reviews and approves
8. **Access**: User gains full member access
9. **Events**: Can browse and RSVP to events

### Admin Journey

1. **Login**: Signs in with admin account
2. **Dashboard**: Views admin dashboard with stats
3. **Review Queue**: Sees pending applications
4. **Review**: Examines applicant details and responses
5. **Score**: Assigns score 1-10
6. **Decision**: Approves, rejects, or waitlists
7. **Notification**: User receives status update
8. **Event Management**: Creates and manages events

### Event RSVP Journey

1. **Browse**: Member views upcoming events
2. **Details**: Clicks event to see full details
3. **RSVP**: Clicks RSVP button
4. **Guest Info**: Enters guest count and notes
5. **Payment**: Pays ticket fee if applicable
6. **Confirmation**: Receives RSVP confirmation
7. **Reminder**: Gets event reminders
8. **Attendance**: Attends event
9. **Check-in**: Gets checked in at event

## Security Features

- **Authentication**: NextAuth.js with secure sessions
- **Authorization**: Role-based access control (RBAC)
- **Payment Security**: PCI-compliant via Stripe
- **CSRF Protection**: Built-in Next.js protection
- **Environment Variables**: Sensitive data in env files
- **Database Security**: Parameterized queries via Prisma

## Performance Optimizations

- **Server Components**: Default server-side rendering
- **API Routes**: Edge-optimized endpoints
- **Database**: Indexed queries for fast lookups
- **Caching**: Static page generation where possible
- **Image Optimization**: Next.js Image component

## Future Enhancements

### Planned Features
- Email notifications for application status
- AI-powered member matching
- Chat/messaging system
- Member directory with filters
- Advanced event features (ticketing tiers, early bird pricing)
- Mobile app (React Native)
- Analytics dashboard
- Referral system
- Member badges and achievements

### Integration Opportunities
- Email providers (SendGrid, Resend)
- SMS notifications (Twilio)
- Calendar integration (Google Calendar, iCal)
- Photo sharing (Cloudinary, AWS S3)
- Video conferencing (Zoom, Google Meet)
- CRM integration (HubSpot, Salesforce)

## Customization Guide

### Branding
- Update colors in `tailwind.config.js`
- Replace logo in navigation
- Customize email templates
- Add custom fonts

### Payment Amounts
- Edit `.env`: `APPLICATION_FEE_AMOUNT`
- Edit `.env`: `PREMIUM_MEMBERSHIP_MONTHLY`

### Application Questions
- Modify `ApplicationForm.tsx`
- Update Prisma schema if adding fields
- Adjust validation in `/api/applications`

### Event Types
- Add types in Prisma schema
- Update event creation form
- Add filtering logic

## Support & Maintenance

### Monitoring
- Set up error tracking (Sentry)
- Monitor API performance
- Track payment success rates
- Review application metrics

### Backups
- Regular database backups
- Code repository backups
- Environment variable backups

### Updates
- Keep dependencies updated
- Monitor security advisories
- Test before deploying updates
