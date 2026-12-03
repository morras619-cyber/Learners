// Simple liveness check used by tests and, later, by the hosting platform.
export function GET() {
  return Response.json({ status: "ok" });
}
