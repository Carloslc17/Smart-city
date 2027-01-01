import jwt from "jsonwebtoken";
import { env } from '../config/env.js';

export const signToken = (user) =>
  jwt.sign({ role: user.role }, env.jwtSecret, {
    subject: user._id.toString(),
    algorithm: env.jwtAlgorithm,
    expiresIn: env.jwtExpiresIn,
    issuer: env.jwtIssuer,
    audience: env.jwtAudience,
  });

export const verifyToken = (token) => jwt.verify(token, env.jwtSecret, {
  algorithms: [env.jwtAlgorithm],
  issuer: env.jwtIssuer,
  audience: env.jwtAudience,
});