import { PrismaAdapter } from "@auth/prisma-adapter";
import GoogleProvider from "next-auth/providers/google";
import DiscordProvider from "next-auth/providers/discord";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { db } from "./db";

export const authOptions = {
  adapter: PrismaAdapter(db),
  secret: process.env.NEXTAUTH_SECRET || "super-secret-questlog-key-123",
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || "placeholder_client_id",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "placeholder_client_secret",
    }),
    DiscordProvider({
      clientId: process.env.DISCORD_CLIENT_ID || "placeholder_client_id",
      clientSecret: process.env.DISCORD_CLIENT_SECRET || "placeholder_client_secret",
    }),
    CredentialsProvider({
      name: "Email",
      credentials: {
        email: { label: "Email", type: "email", placeholder: "player@questlog.com" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Missing credentials");
        }
        const user = await db.user.findUnique({ where: { email: credentials.email } });
        if (!user || !user.password) {
          throw new Error("Invalid credentials");
        }
        const isPasswordValid = await bcrypt.compare(credentials.password, user.password);
        if (!isPasswordValid) {
          throw new Error("Invalid password");
        }
        return user;
      }
    })
  ],
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async signIn({ user, account, profile }) {
      if (account?.provider === "google" && profile?.email_verified !== true) return false;
      if (account?.provider === "discord" && profile?.verified !== true) return false;
      return true; 
    },

    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id;
        
        const dbUser = await db.user.findUnique({
          where: { email: user.email },
          select: { username: true, theme: true, accentColor: true }
        });
        if (dbUser) {
          token.username = dbUser.username;
          token.theme = dbUser.theme;
          token.accentColor = dbUser.accentColor;
        }
      }
      
    
      if (trigger === "update" && session) {
        token.username = session.username || token.username;
      }
      
      return token;
    },
    
  
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id;
        session.user.username = token.username;
        session.user.theme = token.theme;
        session.user.accentColor = token.accentColor;
      }
      return session;
    },
  },
};