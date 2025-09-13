// src/graphql/resolvers/index.js
import { userResolvers } from "./user.js";
import { noteResolvers } from "./note.js";

export const resolvers = {
  Query: {
    ...userResolvers.Query,
    ...noteResolvers.Query,
  },
  Mutation: {
    ...userResolvers.Mutation,
    ...noteResolvers.Mutation,
  },
};
