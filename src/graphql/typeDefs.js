import { gql } from "@apollo/client";

export const typeDefs = gql`
  type User {
    id: ID!
    name: String!
    email: String!
    password: String!
  }
    type Query {
    me: User
    users: [User!]!
  }
    type Mutation {
    register(name: String!, email: String!, password: String!): User!
}
    type Note {
    id: ID!
    title: String!
    content: String!
    user: ID!
    createdAt: String!
    updatedAt: String!
  }
    type Query {
    notes: [Note!]!
    note(id: ID!): Note
  }
    type Mutation {
    createNote(title: String!, content: String!): Note!
    updateNote(id: ID!, title: String!, content: String!): Note!
    deleteNote(id: ID!): Note!
  }
`;

