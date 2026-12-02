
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

export async function onRequestGet({ request, env }) {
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

    const result = await env.DB.prepare(`
      SELECT
        c.id,
        c.full_name,
        c.email,
        c.city,
        c.state,
        c.created_at,
        COUNT(o.id) AS order_count,
        COALESCE(SUM(o.total), 0) AS total_spent
      FROM customers c
      LEFT JOIN orders o ON o.customer_id = c.id
      GROUP BY c.id
      ORDER BY c.created_at DESC
    `).all();

    return json({
      success: true,
      customers: result.results || []
    });

  } catch (error) {
    return json({
      success: false,
      message: "Unable to load customers."
    }, 500);
  }
}
