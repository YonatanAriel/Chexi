// Server-side proxy for the RapidAPI YouTube search endpoint.
// Keeps the RapidAPI key out of the client bundle: the key is read from the
// RAPIDAPI_KEY environment variable (Netlify "functions" scope) and never
// sent to the browser. The client calls this function instead of RapidAPI
// directly.
export async function handler(event) {
  if (event.httpMethod !== "GET") {
    return { statusCode: 405, body: "Method not allowed" };
  }

  const apiKey = process.env.RAPIDAPI_KEY;
  if (!apiKey) {
    return {
      statusCode: 500,
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ error: "Server misconfigured" }),
    };
  }

  const query = event.queryStringParameters?.query;
  if (!query) {
    return {
      statusCode: 400,
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ error: "Missing query" }),
    };
  }

  const upstream = new URL("https://yt-api.p.rapidapi.com/search");
  upstream.searchParams.set("query", query);
  upstream.searchParams.set("type", "video");
  upstream.searchParams.set("sort", "relevance");

  try {
    const res = await fetch(upstream, {
      method: "GET",
      headers: {
        "x-rapidapi-key": apiKey,
        "x-rapidapi-host": "yt-api.p.rapidapi.com",
      },
    });
    const body = await res.text();
    return {
      statusCode: res.status,
      headers: { "content-type": "application/json" },
      body,
    };
  } catch (err) {
    return {
      statusCode: 502,
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ error: "Upstream request failed" }),
    };
  }
}
