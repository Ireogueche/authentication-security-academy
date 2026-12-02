
import { hashPassword } from "../../_utils/auth.js";

export async function onRequestPost({ request, env }) {
  if (!env.DB || !env.ADMIN_SETUP_KEY) {
    return Response.json(
      { success: false, message: "Administrator setup is unavailable." },
      { status: 503 }
    );
  }

  try {
    const body = await request.json();

    const setupKey = String(body.setupKey || "");
    const fullName = String(body.fullName || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    if (setupKey !== env.ADMIN_SETUP_KEY) {
      return Response.json(
        { success: false, message: "Invalid setup credentials." },
        { status: 403 }
      );
    }

    if (
      fullName.length < 2 ||
      fullName.length > 100 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      email.length > 254 ||
      password.length < 12 ||
      password.length > 128
    ) {
      return Response.json(
        {
          success: false,
          message: "Enter valid administrator details. Password must be at least 12 characters."
        },
        { status: 400 }
      );
    }

    const existingAdmin = await env.DB
      .prepare("SELECT id FROM admins LIMIT 1")
      .first();

    if (existingAdmin) {
      return Response.json(
        {
          success: false,
          message: "An administrator account already exists. Setup is closed."
        },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(password);

    const result = await env.DB
      .prepare(`
        INSERT INTO admins (full_name, email, password_hash)
        SELECT ?, ?, ?
        WHERE NOT EXISTS (SELECT 1 FROM admins)
      `)
      .bind(fullName, email, passwordHash)
      .run();

    if (!result.meta || result.meta.changes !== 1) {
      return Response.json(
        {
          success: false,
          message: "Administrator setup has already been completed."
        },
        { status: 409 }
      );
    }

    return Response.json(
      {
        success: true,
        message: "Administrator account created successfully."
      },
      { status: 201 }
    );
  } catch (error) {
    return Response.json(
      {
        success: false,
        message: "Unable to complete administrator setup."
      },
      { status: 500 }
    );
  }
}
