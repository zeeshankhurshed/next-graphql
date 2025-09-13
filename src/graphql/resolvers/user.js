// src/graphql/resolvers/user.ts
import connectDB from "../../lib/db.js";
import User from "../../models/User.js";
import bcrypt from "bcrypt";


export const userResolvers = {
  Mutation: {
    register: async (_parent, { name, email, password }) => {
      await connectDB(); // ensure DB connection

      const existingUser = await User.findOne({ email });
      if (existingUser) throw new Error("User already exists");

      const hashedPassword = await bcrypt.hash(password, 10);

      const user = await User.create({
        name,
        email,
        password: hashedPassword,
      });

      return {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
      };
    },
  },

  Query: {
    me: async (_parent, _args, ctx) => {
      await connectDB();
      if (!ctx.user) throw new Error("Not authenticated");
      return await User.findById(ctx.user.id);
    },
    users: async () => {
      await connectDB();
      return await User.find();
    },
  },
};


