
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
        { success: false, message: "Please sign in to view your cart." },
        { status: 401 }
      );
    }

    const result = await env.DB
      .prepare(`
        SELECT
          c.product_id AS id,
          c.quantity,
          p.name,
          p.description,
          p.category,
          p.price,
          p.stock,
          p.image
        FROM carts c
        JOIN products p ON p.id = c.product_id
        WHERE c.customer_id = ?
        ORDER BY c.created_at ASC
      `)
      .bind(customer.id)
      .all();

    const items = (result.results || []).map(item => ({
      id: item.id,
      name: item.name,
      description: item.description,
      category: item.category,
      price: Number(item.price) / 100,
      stock: Number(item.stock),
      image: item.image,
      quantity: Number(item.quantity)
    }));

    return Response.json({
      success: true,
      items
    });

  } catch (error) {
    console.error("CART GET ERROR:", error);

    return Response.json(
      { success: false, message: "Unable to load your cart." },
      { status: 500 }
    );
  }
}

export async function onRequestPut({ request, env }) {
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
        { success: false, message: "Please sign in to update your cart." },
        { status: 401 }
      );
    }

    const body = await request.json();

    if (!body || !Array.isArray(body.items) || body.items.length > 50) {
      return Response.json(
        { success: false, message: "Invalid cart information." },
        { status: 400 }
      );
    }

    const quantities = new Map();

    for (const item of body.items) {
      const id = String(item && item.id || "").trim();
      const quantity = Number(item && item.quantity);

      if (
        !id ||
        !Number.isInteger(quantity) ||
        quantity < 1 ||
        quantity > 99
      ) {
        return Response.json(
          { success: false, message: "Invalid product or quantity." },
          { status: 400 }
        );
      }

      quantities.set(id, (quantities.get(id) || 0) + quantity);

      if (quantities.get(id) > 99) {
        return Response.json(
          { success: false, message: "The maximum quantity is 99 per product." },
          { status: 400 }
        );
      }
    }

    const items = [];

    for (const [id, quantity] of quantities) {
      const product = await env.DB
        .prepare("SELECT id, stock FROM products WHERE id = ?")
        .bind(id)
        .first();

      if (!product) {
        return Response.json(
          { success: false, message: "A product in your cart was not found." },
          { status: 400 }
        );
      }

      if (quantity > Number(product.stock)) {
        return Response.json(
          {
            success: false,
            message: "The requested quantity exceeds available stock."
          },
          { status: 400 }
        );
      }

      items.push({ id, quantity });
    }

    const statements = [
      env.DB
        .prepare("DELETE FROM carts WHERE customer_id = ?")
        .bind(customer.id)
    ];

    for (const item of items) {
      statements.push(
        env.DB
          .prepare(`
            INSERT INTO carts
              (customer_id, product_id, quantity, updated_at)
            VALUES (?, ?, ?, CURRENT_TIMESTAMP)
          `)
          .bind(customer.id, item.id, item.quantity)
      );
    }

    await env.DB.batch(statements);

    return Response.json({
      success: true,
      message: "Cart saved.",
      items
    });

  } catch (error) {
    console.error("CART PUT ERROR:", error);

    return Response.json(
      { success: false, message: "Unable to save your cart." },
      { status: 500 }
    );
  }
}
