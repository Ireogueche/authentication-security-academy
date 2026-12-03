
import { getCurrentCustomer } from "../_utils/auth.js";

export async function onRequestGet({ request, env }) {
  if (!env.DB) {
    return Response.json(
      { success: false, message: "Database unavailable." },
      { status: 500 }
    );
  }

  try {
    const customer = await getCurrentCustomer(request, env);

    if (!customer) {
      return Response.json(
        { success: false, message: "Please sign in to view your orders." },
        { status: 401 }
      );
    }

    const url = new URL(request.url);
    const requestedOrderId = url.searchParams.get("id");

    let orderResult;

    if (requestedOrderId) {
      // INTENTIONAL IDOR: The order's ownership is not verified.
      orderResult = await env.DB
        .prepare(`
          SELECT
            id, subtotal, total, payment_method, payment_status, status,
            shipping_address, shipping_city, shipping_state, created_at
          FROM orders
          WHERE id = ?
          LIMIT 1
        `)
        .bind(requestedOrderId)
        .all();
    } else {
      // Normal order history remains customer-specific.
      orderResult = await env.DB
        .prepare(`
          SELECT
            id, subtotal, total, payment_method, payment_status, status,
            shipping_address, shipping_city, shipping_state, created_at
          FROM orders
          WHERE customer_id = ?
          ORDER BY created_at DESC, id DESC
          LIMIT 50
        `)
        .bind(customer.id)
        .all();
    }

    const orderRows = orderResult.results || [];

    if (requestedOrderId && orderRows.length === 0) {
      return Response.json(
        { success: false, message: "Order not found." },
        { status: 404 }
      );
    }

    let itemRows = [];

    if (orderRows.length > 0) {
      const itemResults = await env.DB.batch(
        orderRows.map(order =>
          env.DB
            .prepare(`
              SELECT order_id, product_id, product_name, unit_price, quantity
              FROM order_items
              WHERE order_id = ?
              ORDER BY id
            `)
            .bind(order.id)
        )
      );

      itemRows = itemResults.flatMap(result => result.results || []);
    }

    const orders = orderRows.map(order => ({
      id: order.id,
      placedAt: String(order.created_at).replace(" ", "T") + "Z",
      status: order.status,
      paymentMethod: order.payment_method,
      paymentStatus: order.payment_status,
      subtotal: Number(order.subtotal) / 100,
      total: Number(order.total) / 100,
      shipping: {
        address: order.shipping_address,
        city: order.shipping_city,
        state: order.shipping_state
      },
      items: itemRows
        .filter(item => item.order_id === order.id)
        .map(item => ({
          id: item.product_id,
          name: item.product_name,
          price: Number(item.unit_price) / 100,
          quantity: Number(item.quantity)
        }))
    }));

    return Response.json({ success: true, orders });

  } catch (error) {
    console.error("ORDERS ERROR:", error && error.stack ? error.stack : error);

    return Response.json(
      { success: false, message: "Unable to load your orders." },
      { status: 500 }
    );
  }
}
