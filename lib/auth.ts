import { NextAuthOptions } from "next-auth"
import { PrismaAdapter } from "@auth/prisma-adapter"
import { prisma } from "./prisma"
import type { Adapter } from "next-auth/adapters"

// TikTok OAuth Provider Configuration
// Docs: https://developers.tiktok.com/doc/login-kit-web
const TikTokProvider = {
  id: "tiktok",
  name: "TikTok",
  type: "oauth" as const,
  authorization: {
    url: "https://www.tiktok.com/v2/auth/authorize",
    params: {
      client_key: process.env.TIKTOK_CLIENT_ID,
      scope: "user.info.basic",
      response_type: "code",
    },
  },
  token: "https://open.tiktokapis.com/v2/oauth/token/",
  userinfo: "https://open.tiktokapis.com/v2/user/info/",
  clientId: process.env.TIKTOK_CLIENT_ID,
  clientSecret: process.env.TIKTOK_CLIENT_SECRET,
  profile(profile: any) {
    return {
      id: profile.data.user.open_id,
      name: profile.data.user.display_name,
      email: profile.data.user.email || null,
      image: profile.data.user.avatar_url,
      tiktokId: profile.data.user.open_id,
      tiktokUsername: profile.data.user.username,
    }
  },
}

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma) as Adapter,

  providers: [
    TikTokProvider as any, // TikTok provider
    // You can add more providers here (Google, Email, etc.)
  ],

  pages: {
    signIn: '/auth/signin',
    signOut: '/auth/signout',
    error: '/auth/error',
    verifyRequest: '/auth/verify',
    newUser: '/onboarding',
  },

  callbacks: {
    async signIn({ user, account, profile }) {
      // Custom sign-in logic
      return true
    },

    async session({ session, user }) {
      // Add custom fields to session
      if (session.user) {
        session.user.id = user.id
        session.user.role = (user as any).role
        session.user.applicationStatus = (user as any).applicationStatus
        session.user.isPremium = (user as any).isPremium
      }
      return session
    },

    async jwt({ token, user, account, profile }) {
      // Add TikTok data to JWT
      if (account && profile) {
        token.tiktokId = (profile as any).data?.user?.open_id
        token.tiktokUsername = (profile as any).data?.user?.username
      }
      return token
    },
  },

  events: {
    async createUser({ user }) {
      // Send welcome email or perform other actions
      console.log('New user created:', user.id)
    },
  },

  session: {
    strategy: "database",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },

  debug: process.env.NODE_ENV === 'development',
}
