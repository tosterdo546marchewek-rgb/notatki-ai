export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname !== "/api/analyze") {
      return new Response("Not found", { status: 404 });
    }

    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type",
        },
      });
    }

    if (request.method !== "POST") {
      return Response.json({ error: "Method not allowed" }, { status: 405 });
    }

    const apiKey = env?.GEMINI_API_KEY;
    if (!apiKey) {
      return Response.json(
        {
          error: "Brak GEMINI_API_KEY",
          envKeys: Object.keys(env || {}),
        },
        { status: 500 }
      );
    }

    try {
      const data = await request.json();
      const prompt =
        typeof data?.prompt === "string" && data.prompt.trim()
          ? data.prompt.trim()
          : "Streść krótko tę notatkę po polsku w punktach.";

      const parts = [{ text: prompt }];

      if (typeof data?.imageBase64 === "string" && data.imageBase64.length > 0) {
        const rawMime =
          typeof data?.mimeType === "string" && data.mimeType.trim()
            ? data.mimeType.trim()
            : "image/jpeg";
        const mimeType = rawMime === "application/octet-stream" ? "image/jpeg" : rawMime;

        parts.push({
          inline_data: {
            mime_type: mimeType,
            data: data.imageBase64,
          },
        });
      }

      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;

      const geminiRes = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts }],
        }),
      });

      const geminiJson = await geminiRes.json().catch(() => null);

      if (!geminiRes.ok) {
        return Response.json(
          {
            error: "Błąd Gemini API",
            status: geminiRes.status,
            details: geminiJson,
          },
          { status: 502 }
        );
      }

      const text =
        geminiJson?.candidates?.[0]?.content?.parts
          ?.map((part) => part?.text || "")
          .join("")
          .trim() || "";

      return Response.json({ text, summary: text });
    } catch (err) {
      return Response.json(
        { error: err instanceof Error ? err.message : String(err) },
        { status: 500 }
      );
    }
  },
};
