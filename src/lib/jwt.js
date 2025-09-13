// lib/jwt.js
import jwt from "jsonwebtoken";

export function signJWTToken(payload, options = {}) {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET is not defined");
  }
  
  const token = jwt.sign(payload, secret, {
    expiresIn: options.expiresIn || "7d",
    ...options,
  });
  
  return token;
}

export function verifyJWTToken(token) {
  try {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new Error("JWT_SECRET is not defined");
    }
    
    const decoded = jwt.verify(token, secret);
    return decoded;
  } catch (error) {
    console.error("JWT verification failed:", error);
    return null;
  }
}