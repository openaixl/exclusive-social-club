import { UserRole, ApplicationStatus } from "@prisma/client"
import NextAuth, { DefaultSession } from "next-auth"

declare module "next-auth" {
  interface Session {
    user: {
      id: string
      role: UserRole
      applicationStatus: ApplicationStatus
      isPremium: boolean
    } & DefaultSession["user"]
  }

  interface User {
    role: UserRole
    applicationStatus: ApplicationStatus
    isPremium: boolean
    tiktokId?: string
    tiktokUsername?: string
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    role: UserRole
    tiktokId?: string
    tiktokUsername?: string
  }
}
