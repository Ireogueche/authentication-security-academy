
import { getCurrentAdmin } from "../../_utils/auth.js";

export async function onRequestGet({ request, env }) {
  if (!env.DB) {
    return Response.json(
      { success: false, message: "Database unavailable." },
      { status: 500 }
    );
  }

  try {
    const admin = await getCurrentAdmin(request, env);

    if (!admin) {
      return Response.json(
        {
          success: false,
          authenticated: false,
          message: "Administrator sign-in required."
        },
        { status: 401 }
      );
    }

    return Response.json({
      success: true,
      authenticated: true,
      admin: {
        id: admin.id,
        fullName: admin.full_name,
        email: admin.email
      }
    });
  } catch (error) {
    return Response.json(
      {
        success: false,
        message: "Unable to verify administrator session."
      },
      { status: 500 }
    );
  }
}
