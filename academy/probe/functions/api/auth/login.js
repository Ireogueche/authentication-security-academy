
import {
  verifyPassword,
  createSession
} from "../../_utils/auth.js";

const MAX_ATTEMPTS = 5;
const WINDOW_SECONDS = 120;

function jsonResponse(data, status = 200, headers = {}) {
  return Response.json(data, { status, headers });
}

export async function onRequestPost({ request, env }) {
  if (!env.DB) {
    return jsonResponse(
      { success: false, message: "Database unavailable." },
      500
    );
  }

  try {
    const body = await request.json();

    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    if (!email || !password) {
      return jsonResponse(
        {
          success: false,
          message: "Enter your email address and password."
        },
        400
      );
    }

    const ipAddress =
      request.headers.get("CF-Connecting-IP") || "unknown";

    const now = Math.floor(Date.now() / 1000);
    const windowStart = now - WINDOW_SECONDS;

    // Check the number of failed attempts within the observation window.
    const attemptData = await env.DB
      .prepare(`
        SELECT
          COUNT(*) AS attempt_count,
          MIN(attempted_at) AS oldest_attempt
        FROM login_attempts
        WHERE email = ?
          AND ip_address = ?
          AND attempted_at >= ?
      `)
      .bind(email, ipAddress, windowStart)
      .first();

    const attemptCount = Number(attemptData?.attempt_count || 0);

    if (attemptCount >= MAX_ATTEMPTS) {
      const retryAfter = Math.max(
        1,
        Number(attemptData.oldest_attempt) +
          WINDOW_SECONDS - now
      );

      return jsonResponse(
        {
          success: false,
          message: "Too many failed login attempts. Try again later."
        },
        429,
        { "Retry-After": String(retryAfter) }
      );
    }

    // Look up the customer.
    const customer = await env.DB
      .prepare(`
        SELECT id, full_name, email, password_hash
        FROM customers
        WHERE email = ?
        LIMIT 1
      `)
      .bind(email)
      .first();

    // Record unsuccessful attempts.
    // INTENTIONAL RACE CONDITION:
    // The attempt-count check and this insert are separate operations.
    // Concurrent requests can pass the check before other requests
    // have recorded their failed attempts.
    if (!customer) {
      await env.DB
        .prepare(`
          INSERT INTO login_attempts (email, ip_address, attempted_at)
          VALUES (?, ?, ?)
        `)
        .bind(email, ipAddress, now)
        .run();

      return jsonResponse(
        {
          success: false,
          message: "No account was found with that email address."
        },
        401
      );
    }

    const passwordIsValid = await verifyPassword(
      password,
      customer.password_hash
    );

    if (!passwordIsValid) {
      await env.DB
        .prepare(`
          INSERT INTO login_attempts (email, ip_address, attempted_at)
          VALUES (?, ?, ?)
        `)
        .bind(email, ipAddress, now)
        .run();

      return jsonResponse(
        {
          success: false,
          message: "The password is incorrect."
        },
        401
      );
    }

    // Successful authentication clears previous failed attempts.
    await env.DB
      .prepare(`
        DELETE FROM login_attempts
        WHERE email = ? AND ip_address = ?
      `)
      .bind(email, ipAddress)
      .run();

    const session = await createSession(env, customer.id);

    return jsonResponse(
      {
        success: true,
        message: "You have signed in successfully.",
        customer: {
          id: customer.id,
          fullName: customer.full_name,
          email: customer.email
        }
      },
      200,
      { "Set-Cookie": session.cookie }
    );

  } catch (error) {
    console.error("LOGIN ERROR:", error);

    return jsonResponse(
      {
        success: false,
        message: "Unable to sign in. Please try again."
      },
      500
    );
  }
}
