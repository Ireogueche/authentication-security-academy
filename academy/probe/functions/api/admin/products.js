
import {
  getCurrentAdmin
} from "../../_utils/auth.js";

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store"
    }
  });
}

function validText(value, maxLength) {
  return typeof value === "string" &&
    value.trim().length > 0 &&
    value.trim().length <= maxLength;
}

export async function onRequest(context) {
  const { request, env } = context;

  if (!env.DB) {
    return json({ success: false, message: "Database unavailable." }, 503);
  }

  const admin = await getCurrentAdmin(request, env);

  if (!admin) {
    return json({ success: false, message: "Administrator access required." }, 401);
  }

  if (request.method === "GET") {
    try {
      const { results } = await env.DB.prepare(
        `SELECT id, name, description, category, price, stock, image, created_at
         FROM products
         ORDER BY created_at DESC`
      ).all();

      return json({
        success: true,
        products: results || []
      });
    } catch (error) {
      return json({ success: false, message: "Unable to retrieve products." }, 500);
    }
  }

  if (request.method === "POST") {
    let data;

    try {
      data = await request.json();
    } catch {
      return json({ success: false, message: "Invalid request body." }, 400);
    }

    const { id, name, description, category, price, stock, image } = data;

    if (
      !validText(id, 50) ||
      !validText(name, 150) ||
      !validText(category, 80) ||
      !Number.isSafeInteger(price) ||
      price < 0 ||
      !Number.isSafeInteger(stock) ||
      stock < 0 ||
      (description != null && (typeof description !== "string" || description.length > 2000)) ||
      (image != null && (typeof image !== "string" || image.length > 1000))
    ) {
      return json({ success: false, message: "Please provide valid product details." }, 400);
    }

    try {
      await env.DB.prepare(
        `INSERT INTO products (id, name, description, category, price, stock, image)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      ).bind(
        id.trim(),
        name.trim(),
        description || "",
        category.trim(),
        price,
        stock,
        image || ""
      ).run();

      return json({
        success: true,
        message: "Product created successfully."
      }, 201);
    } catch (error) {
      if (String(error.message).toLowerCase().includes("unique")) {
        return json({ success: false, message: "A product with that ID already exists." }, 409);
      }

      return json({ success: false, message: "Unable to create product." }, 500);
    }
  }

  if (request.method === "PUT") {
    let data;

    try {
      data = await request.json();
    } catch {
      return json({ success: false, message: "Invalid request body." }, 400);
    }

    const { id, name, description, category, price, stock, image } = data;

    if (
      !validText(id, 50) ||
      !validText(name, 150) ||
      !validText(category, 80) ||
      !Number.isSafeInteger(price) ||
      price < 0 ||
      !Number.isSafeInteger(stock) ||
      stock < 0 ||
      (description != null && (typeof description !== "string" || description.length > 2000)) ||
      (image != null && (typeof image !== "string" || image.length > 1000))
    ) {
      return json({ success: false, message: "Please provide valid product details." }, 400);
    }

    try {
      const result = await env.DB.prepare(
        `UPDATE products
         SET name = ?, description = ?, category = ?, price = ?, stock = ?, image = ?
         WHERE id = ?`
      ).bind(
        name.trim(),
        description || "",
        category.trim(),
        price,
        stock,
        image || "",
        id.trim()
      ).run();

      if (!result.meta.changes) {
        return json({ success: false, message: "Product not found." }, 404);
      }

      return json({
        success: true,
        message: "Product updated successfully."
      });
    } catch (error) {
      return json({ success: false, message: "Unable to update product." }, 500);
    }
  }

  if (request.method === "DELETE") {
    let data;

    try {
      data = await request.json();
    } catch {
      return json({ success: false, message: "Invalid request body." }, 400);
    }

    if (!validText(data.id, 50)) {
      return json({ success: false, message: "A valid product ID is required." }, 400);
    }

    try {
      const result = await env.DB.prepare(
        "DELETE FROM products WHERE id = ?"
      ).bind(data.id.trim()).run();

      if (!result.meta.changes) {
        return json({ success: false, message: "Product not found." }, 404);
      }

      return json({
        success: true,
        message: "Product deleted successfully."
      });
    } catch (error) {
      return json({
        success: false,
        message: "This product may be linked to existing orders or cart records. It cannot be deleted."
      }, 409);
    }
  }

  return json({ success: false, message: "Method not allowed." }, 405);
}
