
const SESSION_COOKIE = "probe_shop_session";
const ADMIN_SESSION_COOKIE = "probe_shop_admin_session";

const SESSION_DURATION_SECONDS = 7 * 24 * 60 * 60;
const PASSWORD_ITERATIONS = 100000;

function bytesToBase64(bytes) {
  let binary = "";

  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }

  return btoa(binary);
}

function base64ToBytes(value) {
  const binary = atob(value);
  return Uint8Array.from(binary, character => character.charCodeAt(0));
}

function createToken() {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);

  return bytesToBase64(bytes)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

async function hashToken(token) {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(token)
  );

  return bytesToBase64(new Uint8Array(digest));
}

export async function hashPassword(password) {
  const salt = new Uint8Array(16);
  crypto.getRandomValues(salt);

  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );

  const derivedBits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt,
      iterations: PASSWORD_ITERATIONS,
      hash: "SHA-256"
    },
    key,
    256
  );

  return [
    "pbkdf2",
    PASSWORD_ITERATIONS,
    bytesToBase64(salt),
    bytesToBase64(new Uint8Array(derivedBits))
  ].join("$");
}

export async function verifyPassword(password, storedHash) {
  try {
    const parts = storedHash.split("$");

    if (parts.length !== 4 || parts[0] !== "pbkdf2") {
      return false;
    }

    const iterations = Number(parts[1]);

    if (
      !Number.isInteger(iterations) ||
      iterations < 1 ||
      iterations > PASSWORD_ITERATIONS
    ) {
      return false;
    }

    const salt = base64ToBytes(parts[2]);
    const expectedHash = base64ToBytes(parts[3]);

    const key = await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(password),
      "PBKDF2",
      false,
      ["deriveBits"]
    );

    const derivedBits = await crypto.subtle.deriveBits(
      {
        name: "PBKDF2",
        salt,
        iterations,
        hash: "SHA-256"
      },
      key,
      256
    );

    const actualHash = new Uint8Array(derivedBits);

    if (actualHash.length !== expectedHash.length) {
      return false;
    }

    let difference = 0;

    for (let i = 0; i < actualHash.length; i++) {
      difference |= actualHash[i] ^ expectedHash[i];
    }

    return difference === 0;
  } catch {
    return false;
  }
}

function getCookie(request, cookieName) {
  const cookieHeader = request.headers.get("Cookie") || "";

  for (const cookie of cookieHeader.split(";")) {
    const separator = cookie.indexOf("=");

    if (separator === -1) continue;

    const name = cookie.slice(0, separator).trim();
    const value = cookie.slice(separator + 1).trim();

    if (name === cookieName) {
      return value;
    }
  }

  return null;
}

function createCookie(cookieName, token) {
  return [
    `${cookieName}=${token}`,
    "HttpOnly",
    "Secure",
    "SameSite=Lax",
    "Path=/",
    `Max-Age=${SESSION_DURATION_SECONDS}`
  ].join("; ");
}

function clearCookie(cookieName) {
  return [
    `${cookieName}=`,
    "HttpOnly",
    "Secure",
    "SameSite=Lax",
    "Path=/",
    "Max-Age=0"
  ].join("; ");
}

async function createStoredSession(env, tableName, idColumn, accountId) {
  const token = createToken();
  const tokenHash = await hashToken(token);

  const expiresAt = new Date(
    Date.now() + SESSION_DURATION_SECONDS * 1000
  ).toISOString();

  await env.DB
    .prepare(`
      INSERT INTO ${tableName} (id, ${idColumn}, expires_at)
      VALUES (?, ?, ?)
    `)
    .bind(tokenHash, accountId, expiresAt)
    .run();

  return { token, expiresAt };
}

// CUSTOMER AUTHENTICATION

export async function createSession(env, customerId) {
  const session = await createStoredSession(
    env,
    "sessions",
    "customer_id",
    customerId
  );

  return {
    cookie: createCookie(SESSION_COOKIE, session.token),
    expiresAt: session.expiresAt
  };
}

export async function getCurrentCustomer(request, env) {
  const token = getCookie(request, SESSION_COOKIE);

  if (!token) return null;

  const tokenHash = await hashToken(token);
  const now = new Date().toISOString();

  return await env.DB
    .prepare(`
      SELECT
        customers.id,
        customers.full_name,
        customers.email,
        customers.address,
        customers.city,
        customers.state
      FROM sessions
      INNER JOIN customers
        ON customers.id = sessions.customer_id
      WHERE sessions.id = ?
        AND sessions.expires_at > ?
      LIMIT 1
    `)
    .bind(tokenHash, now)
    .first();
}

export async function deleteCurrentSession(request, env) {
  const token = getCookie(request, SESSION_COOKIE);

  if (token) {
    const tokenHash = await hashToken(token);

    await env.DB
      .prepare("DELETE FROM sessions WHERE id = ?")
      .bind(tokenHash)
      .run();
  }
}

export function clearSessionCookie() {
  return clearCookie(SESSION_COOKIE);
}

// ADMINISTRATOR AUTHENTICATION

export async function createAdminSession(env, adminId) {
  const session = await createStoredSession(
    env,
    "admin_sessions",
    "admin_id",
    adminId
  );

  return {
    cookie: createCookie(ADMIN_SESSION_COOKIE, session.token),
    expiresAt: session.expiresAt
  };
}

export async function getCurrentAdmin(request, env) {
  const token = getCookie(request, ADMIN_SESSION_COOKIE);

  if (!token) return null;

  const tokenHash = await hashToken(token);
  const now = new Date().toISOString();

  return await env.DB
    .prepare(`
      SELECT
        admins.id,
        admins.full_name,
        admins.email
      FROM admin_sessions
      INNER JOIN admins
        ON admins.id = admin_sessions.admin_id
      WHERE admin_sessions.id = ?
        AND admin_sessions.expires_at > ?
      LIMIT 1
    `)
    .bind(tokenHash, now)
    .first();
}

export async function deleteCurrentAdminSession(request, env) {
  const token = getCookie(request, ADMIN_SESSION_COOKIE);

  if (token) {
    const tokenHash = await hashToken(token);

    await env.DB
      .prepare("DELETE FROM admin_sessions WHERE id = ?")
      .bind(tokenHash)
      .run();
  }
}

export function clearAdminSessionCookie() {
  return clearCookie(ADMIN_SESSION_COOKIE);
}
