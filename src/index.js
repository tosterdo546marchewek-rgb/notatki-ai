export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/analyze") {
      if (request.method !== "POST") {
        return Response.json({ error: "Method not allowed" }, { status: 405 });
      }

      if (!env.GEMINI_API_KEY) {
        return Response.json({ error: "Brak GEMINI_API_KEY" }, { status: 500 });
      }

      try {
        const body = await request.json();
        // Tutaj wklej swoją dotychczasową logikę wywołania Gemini API z env.GEMINI_API_KEY
        return Response.json({ ok: true, received: Boolean(body) });
      } catch (err) {
        return Response.json({ error: String(err) }, { status: 500 });
      }
    }

    return new Response("Not found", { status: 404 });
  },
};
