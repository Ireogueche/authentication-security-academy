
import {
  hashPassword,
  createSession,
  deleteCurrentSession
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

    const fullName = String(body.fullName || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    if (fullName.length < 2 || fullName.length > 100) {
      return Response.json(
        { success: false, message: "Enter a valid full name." },
        { status: 400 }
      );
    }

    if (
      email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      return Response.json(
        { success: false, message: "Enter a valid email address." },
        { status: 400 }
      );
    }

    // INTENTIONAL LAB WEAKNESS:
    // Short passwords are accepted.
    // No complexity or common-password screening is performed.
    if (password.length < 4 || password.length > 128) {
      return Response.json(
        {
          success: false,
          message: "Password must contain between 4 and 128 characters."
        },
        { status: 400 }
      );
    }

    const existingCustomer = await env.DB
      .prepare("SELECT id FROM customers WHERE email = ?")
      .bind(email)
      .first();

    if (existingCustomer) {
      return Response.json(
        {
          success: false,
          message: "An account with this email already exists."
        },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(password);

    const result = await env.DB
      .prepare(`
        INSERT INTO customers (full_name, email, password_hash)
        VALUES (?, ?, ?)
      `)
      .bind(fullName, email, passwordHash)
      .run();

    const customerId = result.meta.last_row_id;

    await deleteCurrentSession(request, env);

    const session = await createSession(env, customerId);

    return Response.json(
      {
        success: true,
        message: "Your account has been created.",
        customer: {
          id: customerId,
          fullName,
          email
        }
      },
      {
        status: 201,
        headers: {
          "Set-Cookie": session.cookie
        }
      }
    );
  } catch (error) {
    console.error(
      "REGISTER ERROR:",
      error && error.stack ? error.stack : error
    );

    return Response.json(
      {
        success: false,
        message: "Unable to create your account."
      },
      { status: 500 }
    );
  }
}
