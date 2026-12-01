
import {
  deleteCurrentSession,
  clearSessionCookie
} from "../../_utils/auth.js";

export async function onRequestPost({ request, env }) {
  try {
    await deleteCurrentSession(request, env);

    return Response.json(
      {
        success: true,
        message: "You have been signed out."
      },
      {
        headers: {
          "Set-Cookie": clearSessionCookie()
        }
      }
    );
  } catch (error) {
    return Response.json(
      {
        success: false,
        message: "Unable to sign out."
      },
      { status: 500 }
    );
  }
}
