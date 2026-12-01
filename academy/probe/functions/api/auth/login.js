
import {
  verifyPassword,
  createSession
} from "../../_utils/auth.js";

export async function onRequestPost({ request, env }) {
  if (!env.DB) {
    return Response.json(
      { success: false, message: "Database unavailable." },
      { status: 500 }
    );
  }

  try {
    const body = await request.json();

    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    if (!email || !password) {
      return Response.json(
        {
          success: false,
          message: "Enter your email address and password."
        },
        { status: 400 }
      );
    }

    const customer = await env.DB
      .prepare(`
        SELECT id, full_name, email, password_hash
        FROM customers
        WHERE email = ?
        LIMIT 1
      `)
      .bind(email)
      .first();

    // Different responses are intentional for the
    // username-enumeration security assessment lab.
    if (!customer) {
      return Response.json(
        {
          success: false,
          message: "No account was found with that email address."
        },
        { status: 401 }
      );
    }

    const passwordIsValid = await verifyPassword(
      password,
      customer.password_hash
    );

    if (!passwordIsValid) {
      return Response.json(
        {
          success: false,
          message: "The password is incorrect."
        },
        { status: 401 }
      );
    }

    const session = await createSession(env, customer.id);

    return Response.json(
      {
        success: true,
        message: "You have signed in successfully.",
        customer: {
          id: customer.id,
          fullName: customer.full_name,
          email: customer.email
        }
      },
      {
        headers: {
          "Set-Cookie": session.cookie
        }
      }
    );
  } catch (error) {
    return Response.json(
      {
        success: false,
        message: "Unable to sign in. Please try again."
      },
      { status: 500 }
    );
  }
}
