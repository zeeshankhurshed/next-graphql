// src/ApolloProviderWrapper.js
"use client";

import { ApolloProvider } from "@apollo/client/react"; // ✅ Correct import path
import { client } from "@/lib/apolloClient";

export default function ApolloProviderWrapper({ children }) {
  return <ApolloProvider client={client}>{children}</ApolloProvider>;
}