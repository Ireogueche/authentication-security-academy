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
    // Checkout requires a signed-in customer. This is enforced here on the
    // server, not just by hiding buttons in the page.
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
        { success: false, message: "Please complete all delivery information." },
        { status: 400 }
      );
    }
 
    if (!Object.prototype.hasOwnProperty.call(PAYMENT_METHODS, paymentMethod)) {
      return Response.json(
        { success: false, message: "Please select a valid payment method." },
        { status: 400 }
      );
    }
 
    // Combine repeated products and validate quantities.
    const requested = new Map();
    const rawItems = Array.isArray(body.items) ? body.items : [];
 
    if (rawItems.length === 0 || rawItems.length > 50) {
      return Response.json(
        { success: false, message: "Your cart is empty or invalid." },
        { status: 400 }
      );
    }
 
    for (const item of rawItems) {
      const productId = String((item && item.id) || "").trim();
      const quantity = Number(item && item.quantity);
 
      if (
        !productId ||
        !Number.isInteger(quantity) ||
        quantity < 1 ||
        quantity > 99
      ) {
        return Response.json(
          { success: false, message: "Your cart contains an invalid item." },
          { status: 400 }
        );
      }
 
      requested.set(productId, (requested.get(productId) || 0) + quantity);
    }
 
    // Prices come from the database, never from the browser.
    const lines = [];
    let subtotal = 0;
 
    for (const [productId, quantity] of requested) {
      const product = await env.DB
        .prepare("SELECT id, name, price FROM products WHERE id = ?")
        .bind(productId)
        .first();
 
      if (!product) {
        return Response.json(
          { success: false, message: "A product in your cart is unavailable." },
          { status: 400 }
        );
      }
 
      const unitPrice = Number(product.price);
      const lineTotal = unitPrice * quantity;
 
      subtotal += lineTotal;
 
      lines.push({
        productId: product.id,
        productName: product.name,
        unitPrice,
        quantity,
        lineTotal
      });
    }
 
    const orderId = "PS-" + crypto.randomUUID().slice(0, 8).toUpperCase();
 
    const statements = [
      env.DB
        .prepare(`
          INSERT INTO orders (
            id, customer_id, subtotal, total,
            payment_method, payment_status, status,
            shipping_address, shipping_city, shipping_state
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
              order_id, product_id, product_name,
              unit_price, quantity, line_total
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
 
    // Remember the delivery address on the customer's account.
    statements.push(
      env.DB
        .prepare(
          "UPDATE customers SET address = ?, city = ?, state = ? WHERE id = ?"
        )
        .bind(address, city, state, customer.id)
    );
 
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
    console.error("CHECKOUT ERROR:", error && error.stack ? error.stack : error);
    return Response.json(
      { success: false, message: "Unable to place your order." },
      { status: 500 }
    );
  }
}
 
