import { Request, Response, NextFunction } from 'express';
import { connectToDatabase } from '../db';
import { AuthTokenPayload, UserDoc } from '../types';

export interface AuthenticatedRequest extends Request {
  user?: AuthTokenPayload;
}

const DEFAULT_PUBLIC_USERNAME = 'ajit';
const FALLBACK_PUBLIC_USER_ID = '6adc73d456ed8a968a63c0c4';

let cachedPublicUserId: string | null = null;

async function resolvePublicUserId(): Promise<string> {
  if (cachedPublicUserId) {
    return cachedPublicUserId;
  }

  const { db } = await connectToDatabase();
  const user = await db.collection<UserDoc>('users').findOne(
    { normalizedUsername: DEFAULT_PUBLIC_USERNAME },
    { projection: { _id: 1 } }
  );

  cachedPublicUserId = user?._id ? user._id.toString() : FALLBACK_PUBLIC_USER_ID;
  return cachedPublicUserId;
}

/**
 * Attaches Ajit Prasad's existing account ID as the default public dataset
 * without requiring authentication or exposing any account credentials.
 */
export async function attachPublicUser(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = await resolvePublicUserId();
    req.user = {
      userId,
      username: 'Ajit',
      role: 'user',
    };
    next();
  } catch (err: any) {
    console.error('Failed to resolve public dataset owner:', err.message);
    res.status(500).json({ error: 'Failed to load public directory dataset' });
  }
}
