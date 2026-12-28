export async function onRequestPost(context) {
  try {
    const { imageBase64, mimeType, mode } = await context.request.json();
    const apiKey = context.env.GEMINI_API_KEY;

    if (!apiKey) {
      return new Response(JSON.stringify({ error: "Brak GEMINI_API_KEY" }), {
        status: 500,
        headers: { "Content-Type": "application/json" }
      });
    }

    const prompt =
      mode === "summary"
        ? "Przeczytaj tekst ze zdjęcia (notatki/podręcznik) i zrób zwięzłe podsumowanie po polsku: streszczenie, punkty, definicje."
        : "Na podstawie zdjęcia zrób po polsku 5 pytań wielokrotnego wyboru (A-D) i na końcu podaj klucz odpowiedzi z krótkim wyjaśnieniem.";

    const model = "gemini-3.5-flash-lite";
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{
          parts: [
            { text: prompt },
            { inline_data: { mime_type: mimeType || "image/jpeg", data: imageBase64 } }
          ]
        }]
      })
    });

    const data = await res.json();
    if (!res.ok) {
      return new Response(JSON.stringify({ error: data?.error?.message || "Błąd Gemini API" }), {
        status: res.status,
        headers: { "Content-Type": "application/json" }
      });
    }

    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
    return new Response(JSON.stringify({ text }), {
      headers: { "Content-Type": "application/json" }
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: e.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
}