
import { getCurrentAdmin } from "../../_utils/auth.js";

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store"
    }
  });
}

const VALID_STATUSES = [
  "Pending",
  "Processing",
  "Shipped",
  "Delivered"
];

export async function onRequest({ request, env }) {
  if (!env.DB) {
    return json({ success: false, message: "Database unavailable." }, 503);
  }

  const admin = await getCurrentAdmin(request, env);

  if (!admin) {
    return json({
      success: false,
      message: "Administrator access required."
    }, 401);
  }

  if (request.method === "GET") {
    const url = new URL(request.url);
    const orderId = url.searchParams.get("id");

    try {
      if (orderId) {
        const order = await env.DB.prepare(
          `SELECT
            o.id,
            o.customer_id,
            o.subtotal,
            o.total,
            o.payment_method,
            o.payment_status,
            o.status,
            o.shipping_address,
            o.shipping_city,
            o.shipping_state,
            o.created_at,
            c.full_name AS customer_name,
            c.email AS customer_email
          FROM orders o
          JOIN customers c ON c.id = o.customer_id
          WHERE o.id = ?`
        ).bind(orderId).first();

        if (!order) {
          return json({
            success: false,
            message: "Order not found."
          }, 404);
        }

        const { results: items } = await env.DB.prepare(
          `SELECT
            product_id,
            product_name,
            unit_price,
            quantity,
            line_total
          FROM order_items
          WHERE order_id = ?`
        ).bind(orderId).all();

        return json({
          success: true,
          order,
          items: items || []
        });
      }

      const { results } = await env.DB.prepare(
        `SELECT
          o.id,
          o.customer_id,
          o.subtotal,
          o.total,
          o.payment_method,
          o.payment_status,
          o.status,
          o.shipping_address,
          o.shipping_city,
          o.shipping_state,
          o.created_at,
          c.full_name AS customer_name,
          c.email AS customer_email,
          COUNT(oi.id) AS item_count
        FROM orders o
        JOIN customers c ON c.id = o.customer_id
        LEFT JOIN order_items oi ON oi.order_id = o.id
        GROUP BY o.id
        ORDER BY o.created_at DESC`
      ).all();

      return json({
        success: true,
        orders: results || []
      });
    } catch (error) {
      return json({
        success: false,
        message: "Unable to retrieve orders."
      }, 500);
    }
  }

  if (request.method === "PUT") {
    let data;

    try {
      data = await request.json();
    } catch {
      return json({
        success: false,
        message: "Invalid request body."
      }, 400);
    }

    if (
      typeof data.id !== "string" ||
      !data.id.trim() ||
      !VALID_STATUSES.includes(data.status)
    ) {
      return json({
        success: false,
        message: "A valid order ID and order status are required."
      }, 400);
    }

    try {
      const result = await env.DB.prepare(
        `UPDATE orders
         SET status = ?
         WHERE id = ?`
      ).bind(data.status, data.id.trim()).run();

      if (!result.meta.changes) {
        return json({
          success: false,
          message: "Order not found."
        }, 404);
      }

      return json({
        success: true,
        message: "Order status updated successfully."
      });
    } catch (error) {
      return json({
        success: false,
        message: "Unable to update order status."
      }, 500);
    }
  }

  return json({
    success: false,
    message: "Method not allowed."
  }, 405);
}
