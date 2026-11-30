
export async function onRequestGet() {
  return Response.json({
    success: true,
    message: "Probe Shop API is running.",
    service: "Probe Shop",
    status: "healthy"
  });
}
