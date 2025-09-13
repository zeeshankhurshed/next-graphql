// src/app/api/graphql/route.js
import { ApolloServer } from "@apollo/server";
import { startServerAndCreateNextHandler } from "@as-integrations/next";
import { typeDefs } from "../../../graphql/typeDefs";
import { resolvers } from "../../../graphql/resolvers";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/route";

const server = new ApolloServer({
  typeDefs,
  resolvers,
});

const handler = startServerAndCreateNextHandler(server, {
  context: async (req) => {
    // ✅ Handle cases where req might be undefined
    if (!req) {
      return { user: null };
    }
    
    try {
      // ✅ Clone the request to avoid issues
      const session = await getServerSession({ req, ...authOptions });
      return { 
        user: session?.user || null 
      };
    } catch (error) {
      console.error("Context error:", error);
      return { user: null };
    }
  },
});

export { handler as GET, handler as POST };