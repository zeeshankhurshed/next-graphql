// src/graphql/context.ts
import User from "../../models/User.js";
import { getServerSession } from "next-auth";
import { authOptions } from "../pages/api/auth/[...nextauth]";

export const createContext = async ({ req, res }) => {
  const session = await getServerSession(req, res, authOptions);

  let user = null;
  if (session?.user?.email) {
    user = await User.findOne({ email: session.user.email });
  }

  return { user, models: { User } };
};
