
import {
  deleteCurrentAdminSession,
  clearAdminSessionCookie
} from "../../_utils/auth.js";

export async function onRequestPost({ request, env }) {
  if (!env.DB) {
    return Response.json(
      { success: false, message: "Database unavailable." },
      { status: 500 }
    );
  }

  try {
    await deleteCurrentAdminSession(request, env);

    return Response.json(
      {
        success: true,
        message: "Administrator signed out successfully."
      },
      {
        headers: {
          "Set-Cookie": clearAdminSessionCookie()
        }
      }
    );
  } catch (error) {
    return Response.json(
      {
        success: false,
        message: "Unable to sign out. Please try again."
      },
      { status: 500 }
    );
  }
}
