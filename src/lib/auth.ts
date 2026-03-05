import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js"; 
import { Resend } from "resend";
import prisma from "./prisma";
import { resetPasswordTemplate, verifyEmailTemplate, welcomeEmailTemplate } from "./email-templates";

const resend = new Resend(process.env.RESEND_API_KEY);
 
export const auth = betterAuth({
  appName: "WaziRent",

  baseURL: process.env.BETTER_AUTH_URL, 


  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),


  session: {
    expiresIn: 60 * 60 * 24 * 30, 
    updateAge: 60 * 60 * 24, 
    cookieCache: {
      enabled: true,
      maxAge: 60 * 5, 
    },
  },


  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "USER",
        input: true,
      },
      phone: {
        type: "string",
        required: false,
        input: true,
      },
    },
  },

  
  emailAndPassword: {
    enabled: true,
    autoSignIn: true,
    minPasswordLength: 8,
    requireEmailVerification: false,

    sendResetPassword: async ({ user, url }) => {
      await resend.emails.send({
        from: process.env.RESEND_FROM_EMAIL ?? "noreply@wazirent.com",
        to: user.email,
        subject: "Reset your WaziRent password",
        html: resetPasswordTemplate(url),
      });
    },
  },


  emailVerification: {
    sendOnSignUp: false,
    autoSignInAfterVerification: true,
    sendVerificationEmail: async ({ user, url }) => {
      await resend.emails.send({
        from: process.env.RESEND_FROM_EMAIL ?? "noreply@wazirent.com",
        to: user.email,
        subject: "Verify your WaziRent account",
        html: verifyEmailTemplate(url),
      });
    },
  },

  
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      mapProfileToUser: (profile: any) => ({
        name: profile.name,
        email: profile.email,
        emailVerified: profile.email_verified ?? false,
        image: profile.picture,
        role: "USER",
      }),
    }, 
    apple: {
      clientId: process.env.APPLE_CLIENT_ID!,
      clientSecret: process.env.APPLE_CLIENT_SECRET!,
    },
  },

  
  account: {
    accountLinking: {
      enabled: true,
      trustedProviders: ["google", "apple"],
    },
  },

  
  trustedOrigins: [process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"],

  
  plugins: [nextCookies()],
});

export type Session = typeof auth.$Infer.Session.session;
export type User = typeof auth.$Infer.Session.user;

