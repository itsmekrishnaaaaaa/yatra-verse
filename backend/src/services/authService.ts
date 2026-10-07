import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import jwt from 'jsonwebtoken';
import { Prisma, type User } from '@prisma/client';
import { prisma } from '../config/prisma';
import { env } from '../config/env';
import { HttpError } from '../middleware/errorHandler';

const scryptAsync = promisify(scrypt) as (password: string, salt: Buffer, keylen: number) => Promise<Buffer>;
const KEY_LENGTH = 64;
const TOKEN_ISSUER = 'yatra-verse';

export type PublicUser = {
  id: string;
  email: string;
  displayName: string | null;
  avatarUrl: string | null;
  createdAt: string;
};

export type AuthSession = { token: string; user: PublicUser };

/** Stored as `scrypt$<salt hex>$<hash hex>` so the scheme can be upgraded later. */
async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const hash = await scryptAsync(password, salt, KEY_LENGTH);
  return `scrypt$${salt.toString('hex')}$${hash.toString('hex')}`;
}

async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [scheme, saltHex, hashHex] = stored.split('$');
  if (scheme !== 'scrypt' || !saltHex || !hashHex) return false;
  const expected = Buffer.from(hashHex, 'hex');
  const actual = await scryptAsync(password, Buffer.from(saltHex, 'hex'), expected.length);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

// Hashed once at startup so a login for an unknown email costs the same as a
// wrong password, which keeps response timing from revealing registered emails.
const dummyHash = hashPassword(randomBytes(16).toString('hex'));

function toPublicUser(user: User): PublicUser {
  return {
    id: user.id,
    email: user.email,
    displayName: user.displayName,
    avatarUrl: user.avatarUrl,
    createdAt: user.createdAt.toISOString(),
  };
}

function signToken(userId: string): string {
  return jwt.sign({}, env.auth.secret, {
    subject: userId,
    issuer: TOKEN_ISSUER,
    expiresIn: `${env.auth.tokenTtlDays}d`,
    algorithm: 'HS256',
  });
}

/** Returns the user id for a valid token, or null. */
export function verifyToken(token: string): string | null {
  try {
    const payload = jwt.verify(token, env.auth.secret, {
      issuer: TOKEN_ISSUER,
      algorithms: ['HS256'],
    });
    return typeof payload === 'object' && typeof payload.sub === 'string' ? payload.sub : null;
  } catch {
    return null;
  }
}

function normaliseEmail(email: string): string {
  return email.trim().toLowerCase();
}

export async function register(input: {
  email: string;
  password: string;
  displayName: string;
}): Promise<AuthSession> {
  const email = normaliseEmail(input.email);
  const passwordHash = await hashPassword(input.password);

  try {
    const user = await prisma.user.create({
      data: { email, passwordHash, displayName: input.displayName.trim() },
    });
    return { token: signToken(user.id), user: toPublicUser(user) };
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
      throw new HttpError(409, 'An account with this email already exists', 'EMAIL_TAKEN');
    }
    throw err;
  }
}

export async function login(input: { email: string; password: string }): Promise<AuthSession> {
  const user = await prisma.user.findUnique({ where: { email: normaliseEmail(input.email) } });
  const ok = await verifyPassword(input.password, user?.passwordHash ?? (await dummyHash));

  if (!user || !user.passwordHash || !ok) {
    throw new HttpError(401, 'Incorrect email or password', 'INVALID_CREDENTIALS');
  }
  return { token: signToken(user.id), user: toPublicUser(user) };
}

export async function getUser(id: string): Promise<PublicUser> {
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) throw new HttpError(401, 'Your session has ended. Please sign in again.', 'UNAUTHENTICATED');
  return toPublicUser(user);
}

export async function updateUser(id: string, data: { displayName?: string }): Promise<PublicUser> {
  const user = await prisma.user.update({
    where: { id },
    data: { displayName: data.displayName?.trim() },
  });
  return toPublicUser(user);
}
