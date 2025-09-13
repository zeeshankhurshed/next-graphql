// app/api/auth/[...nextauth]/route.js
import NextAuth from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcrypt";
import connectDB from "@/lib/db.js";
import User from "@/models/User.js";
import { signJWTToken } from "@/lib/jwt.js";

export const authOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),

    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        try {
          await connectDB();

          if (!credentials?.email || !credentials?.password) {
            throw new Error("Email and password are required");
          }

          console.log("👉 Login attempt:", credentials.email);

          const user = await User.findOne({ email: credentials.email }).select("+password");
          if (!user) {
            console.log("❌ User not found:", credentials.email);
            return null;
          }

          // Handle Google users who try to login with credentials
          if (user.password === "" && user.provider === "google") {
            throw new Error("Please sign in with Google");
          }

          const isPasswordValid = await bcrypt.compare(
            credentials.password,
            user.password
          );
          
          if (!isPasswordValid) {
            console.log("❌ Invalid password for:", credentials.email);
            return null;
          }

          console.log("✅ User authenticated:", user.email);

          const userObj = user.toObject();
          delete userObj.password;

          const accessToken = signJWTToken(
            { 
              id: user._id.toString(), 
              email: user.email, 
              role: user.role 
            },
            { expiresIn: "7d" }
          );

          return { 
            ...userObj, 
            id: user._id.toString(), 
            accessToken 
          };
        } catch (error) {
          console.error("Authorization error:", error);
          return null;
        }
      },
    }),
  ],

  pages: {
    signIn: "/login",
    error: "/login",
  },

  secret: process.env.NEXTAUTH_SECRET,
  session: { 
    strategy: "jwt",
    maxAge: 7 * 24 * 60 * 60, // 7 days
  },

  callbacks: {
    async signIn({ user, account }) {
      try {
        await connectDB();

        if (account?.provider === "google") {
          const existingUser = await User.findOne({ email: user.email });
          
          if (!existingUser) {
            await User.create({
              name: user.name,
              email: user.email,
              password: "",
              provider: "google",
              role: "USER",
            });
          } else if (existingUser.provider !== "google") {
            // User exists but signed up with credentials
            throw new Error("Please sign in with your email and password");
          }
        }
        
        return true;
      } catch (error) {
        console.error("SignIn callback error:", error);
        return false;
      }
    },

    async jwt({ token, user, account }) {
      // Initial sign in
      if (user && account) {
        token.accessToken = user.accessToken;
        token.id = user.id;
        token.role = user.role || "USER";
        token.provider = account.provider;
      }
      return token;
    },

    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id;
        session.user.accessToken = token.accessToken;
        session.user.role = token.role;
        session.user.provider = token.provider;
      }
      return session;
    },
  },

  debug: process.env.NODE_ENV === "development",
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };