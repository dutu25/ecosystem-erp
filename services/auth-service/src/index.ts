import { Elysia, t } from 'elysia';
import { eq } from 'drizzle-orm';
import { db } from './db';
import { users } from './db/schema';
import { redis } from './redis';

const PORT = process.env.PORT || 3001;
const COOKIE_DOMAIN = process.env.COOKIE_DOMAIN || 'localhost';
const SESSION_TTL = 7 * 24 * 60 * 60; // 7 days in seconds

const app = new Elysia()
  .onRequest(({ request }) => {
    console.log(`[Auth Service] Incoming: ${request.method} ${request.url}`);
  })
  .get('/health', () => ({ status: 'ok', service: 'auth-service' }))
  .post(
    '/auth/register',
    async ({ body, set }) => {
      const { email, password, name } = body;

      // Check if user already exists
      const existingUser = await db.select().from(users).where(eq(users.email, email)).limit(1);
      if (existingUser.length > 0) {
        set.status = 400;
        return { error: 'Email already registered' };
      }

      // Hash password using Bun.password
      const passwordHash = await Bun.password.hash(password, {
        algorithm: 'bcrypt',
        cost: 10,
      });

      // Insert new user
      const [newUser] = await db
        .insert(users)
        .values({
          email,
          passwordHash,
          name: name || null,
        })
        .returning();

      return {
        message: 'User registered successfully',
        user: {
          id: newUser.id,
          email: newUser.email,
          name: newUser.name,
          createdAt: newUser.createdAt,
        },
      };
    },
    {
      body: t.Object({
        email: t.String({ format: 'email' }),
        password: t.String({ minLength: 6 }),
        name: t.Optional(t.String()),
      }),
    }
  )
  .post(
    '/auth/login',
    async ({ request, body, cookie: { session_id }, set }) => {
      const { email, password } = body;

      // Find user
      const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
      if (!user) {
        set.status = 401;
        return { error: 'Invalid email or password' };
      }

      // Verify password
      const isPasswordValid = await Bun.password.verify(password, user.passwordHash);
      if (!isPasswordValid) {
        set.status = 401;
        return { error: 'Invalid email or password' };
      }

      // Create session
      const sessionId = crypto.randomUUID();
      const sessionData = {
        userId: user.id,
        email: user.email,
      };

      // Store session in Redis
      await redis.set(`session:${sessionId}`, JSON.stringify(sessionData), 'EX', SESSION_TTL);

      // Determine cookie domain and secure flag dynamically
      const hostHeader = request.headers.get('x-forwarded-host') || request.headers.get('host') || 'localhost';
      const hostname = hostHeader.split(':')[0];
      const isHttps = request.headers.get('x-forwarded-proto') === 'https' || process.env.NODE_ENV === 'production';
      const cookieDomain = process.env.COOKIE_DOMAIN || (hostname === 'localhost' ? 'localhost' : hostname);

      // Set HttpOnly Cookie
      session_id.value = sessionId;
      session_id.httpOnly = true;
      session_id.secure = isHttps;
      session_id.sameSite = 'lax';
      session_id.path = '/';
      session_id.domain = cookieDomain;
      session_id.maxAge = SESSION_TTL;

      return {
        message: 'Login successful',
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
        },
      };
    },
    {
      body: t.Object({
        email: t.String({ format: 'email' }),
        password: t.String(),
      }),
    }
  )
  .get('/auth/me', async ({ cookie: { session_id }, set }) => {
    const sessionId = session_id?.value;

    if (!sessionId) {
      set.status = 401;
      return { error: 'Unauthorized: No session provided' };
    }

    // Check Redis for session
    const sessionStr = await redis.get(`session:${sessionId}`);
    if (!sessionStr) {
      set.status = 401;
      return { error: 'Unauthorized: Invalid or expired session' };
    }

    const sessionData = JSON.parse(sessionStr) as { userId: string; email: string };

    // Fetch user from DB
    const [user] = await db.select().from(users).where(eq(users.id, sessionData.userId)).limit(1);
    if (!user) {
      set.status = 401;
      return { error: 'User not found' };
    }

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        createdAt: user.createdAt,
      },
    };
  })
  .post('/auth/logout', async ({ request, cookie: { session_id }, set }) => {
    const sessionId = session_id?.value;

    if (sessionId) {
      // Remove session from Redis
      await redis.del(`session:${sessionId}`);
    }

    const hostHeader = request.headers.get('x-forwarded-host') || request.headers.get('host') || 'localhost';
    const hostname = hostHeader.split(':')[0];
    const cookieDomain = process.env.COOKIE_DOMAIN || (hostname === 'localhost' ? 'localhost' : hostname);

    // Clear cookie
    session_id.value = '';
    session_id.httpOnly = true;
    session_id.path = '/';
    session_id.domain = cookieDomain;
    session_id.maxAge = 0;

    return { message: 'Logged out successfully' };
  });

app.listen(Number(PORT), () => {
  console.log(`Auth service running at http://localhost:${PORT}`);
});

export type App = typeof app;
