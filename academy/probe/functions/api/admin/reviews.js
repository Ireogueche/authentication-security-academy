
import { getCurrentAdmin } from "../../_utils/auth.js";

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store"
    }
  });
}

export async function onRequest({ request, env }) {
  try {
    if (!env.DB) {
      return json({ success: false, message: "Database unavailable." }, 503);
    }

    const admin = await getCurrentAdmin(request, env);

    if (!admin) {
      return json({
        success: false,
        message: "Administrator authentication required."
      }, 401);
    }

    if (request.method === "GET") {
      const result = await env.DB.prepare(`
        SELECT
          r.id,
          r.customer_id,
          r.rating,
          r.review_text,
          r.status,
          r.created_at,
          c.full_name AS customer_name,
          c.email AS customer_email
        FROM reviews r
        JOIN customers c ON c.id = r.customer_id
        ORDER BY r.created_at DESC
      `).all();

      return json({
        success: true,
        reviews: result.results || []
      });
    }

    if (request.method === "PUT") {
      const body = await request.json();
      const id = Number(body.id);
      const status = String(body.status || "");

      if (!Number.isInteger(id) || id < 1) {
        return json({ success: false, message: "Invalid review ID." }, 400);
      }

      if (!["Pending", "Published", "Hidden"].includes(status)) {
        return json({ success: false, message: "Invalid review status." }, 400);
      }

      const result = await env.DB.prepare(`
        UPDATE reviews
        SET status = ?
        WHERE id = ?
      `).bind(status, id).run();

      if (!result.meta.changes) {
        return json({ success: false, message: "Review not found." }, 404);
      }

      return json({
        success: true,
        message: "Review status updated."
      });
    }

    return json({ success: false, message: "Method not allowed." }, 405);

  } catch (error) {
    return json({
      success: false,
      message: "Unable to process review request."
    }, 500);
  }
}
