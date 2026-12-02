
import { getCurrentCustomer } from "../_utils/auth.js";

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store"
    }
  });
}

export async function onRequestGet({ env }) {
  try {
    const result = await env.DB.prepare(`
      SELECT
        r.id,
        r.rating,
        r.review_text,
        r.created_at,
        c.full_name AS customer_name,
        c.email AS customer_email
      FROM reviews r
      JOIN customers c ON c.id = r.customer_id
      WHERE r.status = 'Published'
      ORDER BY r.created_at DESC
    `).all();

    return json({
      success: true,
      reviews: result.results || []
    });
  } catch (error) {
    return json({
      success: false,
      message: "Unable to load reviews."
    }, 500);
  }
}

export async function onRequestPost({ request, env }) {
  try {
    const customer = await getCurrentCustomer(request, env);

    if (!customer) {
      return json({
        success: false,
        message: "Please sign in before submitting a review."
      }, 401);
    }

    const body = await request.json();
    const rating = Number(body.rating);
    const reviewText = String(body.reviewText || "").trim();

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return json({
        success: false,
        message: "Please select a rating between 1 and 5."
      }, 400);
    }

    if (reviewText.length < 5 || reviewText.length > 1000) {
      return json({
        success: false,
        message: "Your review must contain between 5 and 1000 characters."
      }, 400);
    }

    const result = await env.DB.prepare(`
      INSERT INTO reviews (customer_id, rating, review_text)
      VALUES (?, ?, ?)
    `).bind(customer.id, rating, reviewText).run();

    return json({
      success: true,
      message: "Your review has been submitted.",
      reviewId: result.meta.last_row_id
    }, 201);

  } catch (error) {
    return json({
      success: false,
      message: "Unable to submit your review."
    }, 500);
  }
}
