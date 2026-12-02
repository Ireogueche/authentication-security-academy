
import { getCurrentCustomer } from "../_utils/auth.js";

const PAYMENT_METHODS = {
  cash_on_delivery: "Cash on delivery - demonstration",
  test_payment: "Simulation only - no real payment"
};

function clean(value, maxLength) {
  return String(value || "").trim().slice(0, maxLength);
}

export async function onRequestPost({ request, env }) {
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
        { success: false, message: "Please sign in to check out." },
        { status: 401 }
      );
    }

    const body = await request.json();

    const address = clean(body.address, 200);
    const city = clean(body.city, 100);
    const state = clean(body.state, 100);
    const paymentMethod = String(body.paymentMethod || "");

    if (!address || !city || !state) {
      return Response.json(
        {
          success: false,
          message: "Please complete all delivery information."
        },
        { status: 400 }
      );
    }

    if (!Object.prototype.hasOwnProperty.call(
      PAYMENT_METHODS,
      paymentMethod
    )) {
      return Response.json(
        { success: false, message: "Please select a valid payment method." },
        { status: 400 }
      );
    }

    // Retrieve the authenticated customer's cart from D1.
    const cartResult = await env.DB
      .prepare(`
        SELECT
          c.product_id,
          c.quantity,
          p.name,
          p.price,
          p.stock
        FROM carts c
        JOIN products p ON p.id = c.product_id
        WHERE c.customer_id = ?
      `)
      .bind(customer.id)
      .all();

    const cartItems = cartResult.results || [];

    if (cartItems.length === 0) {
      return Response.json(
        { success: false, message: "Your cart is empty." },
        { status: 400 }
      );
    }

    const lines = [];
    let subtotal = 0;

    for (const item of cartItems) {
      const quantity = Number(item.quantity);
      const stock = Number(item.stock);
      const unitPrice = Number(item.price);

      if (
        !Number.isInteger(quantity) ||
        quantity < 1 ||
        !Number.isFinite(stock) ||
        quantity > stock
      ) {
        return Response.json(
          {
            success: false,
            message: `Insufficient stock for ${item.name}. Please update your cart.`
          },
          { status: 400 }
        );
      }

      if (!Number.isSafeInteger(unitPrice) || unitPrice < 0) {
        throw new Error("Invalid product price in database.");
      }

      const lineTotal = unitPrice * quantity;

      if (!Number.isSafeInteger(lineTotal)) {
        throw new Error("Order amount is too large.");
      }

      subtotal += lineTotal;

      if (!Number.isSafeInteger(subtotal)) {
        throw new Error("Order total is too large.");
      }

      lines.push({
        productId: item.product_id,
        productName: item.name,
        unitPrice,
        quantity,
        lineTotal
      });
    }

    const orderId =
      "PS-" + crypto.randomUUID().slice(0, 8).toUpperCase();

    const statements = [
      env.DB
        .prepare(`
          INSERT INTO orders (
            id,
            customer_id,
            subtotal,
            total,
            payment_method,
            payment_status,
            status,
            shipping_address,
            shipping_city,
            shipping_state
          )
          VALUES (?, ?, ?, ?, ?, ?, 'Pending', ?, ?, ?)
        `)
        .bind(
          orderId,
          customer.id,
          subtotal,
          subtotal,
          paymentMethod,
          PAYMENT_METHODS[paymentMethod],
          address,
          city,
          state
        )
    ];

    for (const line of lines) {
      statements.push(
        env.DB
          .prepare(`
            INSERT INTO order_items (
              order_id,
              product_id,
              product_name,
              unit_price,
              quantity,
              line_total
            )
            VALUES (?, ?, ?, ?, ?, ?)
          `)
          .bind(
            orderId,
            line.productId,
            line.productName,
            line.unitPrice,
            line.quantity,
            line.lineTotal
          )
      );
    }

    // Save the customer's latest delivery address.
    statements.push(
      env.DB
        .prepare(`
          UPDATE customers
          SET address = ?, city = ?, state = ?
          WHERE id = ?
        `)
        .bind(address, city, state, customer.id)
    );

    // Remove purchased items from this customer's database cart.
    statements.push(
      env.DB
        .prepare("DELETE FROM carts WHERE customer_id = ?")
        .bind(customer.id)
    );

    // D1 batch executes these statements as one transaction.
    await env.DB.batch(statements);

    return Response.json(
      {
        success: true,
        message: "Your order has been placed.",
        order: {
          id: orderId,
          total: subtotal / 100
        }
      },
      { status: 201 }
    );

  } catch (error) {
    console.error(
      "CHECKOUT ERROR:",
      error && error.stack ? error.stack : error
    );

    return Response.json(
      { success: false, message: "Unable to place your order." },
      { status: 500 }
    );
  }
}

