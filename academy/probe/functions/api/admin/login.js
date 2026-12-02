
import {
  verifyPassword,
  createAdminSession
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
          message: "Enter your administrator email and password."
        },
        { status: 400 }
      );
    }

    const admin = await env.DB
      .prepare(`
        SELECT id, full_name, email, password_hash
        FROM admins
        WHERE email = ?
        LIMIT 1
      `)
      .bind(email)
      .first();

    if (!admin) {
      return Response.json(
        {
          success: false,
          message: "Invalid administrator email or password."
        },
        { status: 401 }
      );
    }

    const passwordIsValid = await verifyPassword(
      password,
      admin.password_hash
    );

    if (!passwordIsValid) {
      return Response.json(
        {
          success: false,
          message: "Invalid administrator email or password."
        },
        { status: 401 }
      );
    }

    const session = await createAdminSession(env, admin.id);

    return Response.json(
      {
        success: true,
        message: "Administrator signed in successfully.",
        admin: {
          id: admin.id,
          fullName: admin.full_name,
          email: admin.email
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
