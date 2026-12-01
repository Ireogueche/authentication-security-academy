export async function onRequestGet({ env }) {
  if (!env.DB) {
    return Response.json(
      {
        success: false,
        message: "The D1 database binding is not available."
      },
      { status: 500 }
    );
  }

  try {
    const result = await env.DB
      .prepare("SELECT 1 AS database_connected")
      .first();

    return Response.json({
      success: true,
      message: "Probe Shop API and database are working.",
      database: "probe-shop-db",
      check: result
    });
  } catch {
    return Response.json(
      {
        success: false,
        message: "The database connection test failed."
      },
      { status: 500 }
    );
  }
}
