export async function onRequestGet({ env }) {
  try {
    const { results } = await env.DB
      .prepare(`
        SELECT id, name, description, category, price, stock, image
        FROM products
        ORDER BY id
      `)
      .all();

    const products = results.map(product => ({
      ...product,
      price: product.price / 100
    }));

    return Response.json({
      success: true,
      count: products.length,
      products
    });
  } catch (error) {
    return Response.json(
      {
        success: false,
        message: "Unable to retrieve products."
      },
      { status: 500 }
    );
  }
}
