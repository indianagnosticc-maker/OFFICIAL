import { handleYuki, json } from "./yuki.js";
import { handleCoco } from "./coco.js";
import { handleDb } from "./db.js";
export { Hub } from "./db.js";

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const p = url.pathname;

    if (p === "/api/db" || p === "/api/live") {
      return handleDb(request, env, ctx);
    }

    if (p === "/api/yuki") {
      if (request.method !== "POST") {
        return json(405, { error: "Method not allowed" });
      }
      return handleYuki(request, env);
    }

    if (p === "/api/coco") {
      if (request.method !== "POST") {
        return json(405, { error: "Method not allowed" });
      }
      return handleCoco(request, env);
    }

    if (p === "/login.html") {
      return Response.redirect(new URL("/login" + url.search, url), 302);
    }

    if (p === "/index.html" || p === "/index") {
      return Response.redirect(new URL("/chat" + url.search, url), 302);
    }

    if (p === "/" || p === "/login") {
      return env.ASSETS.fetch(
        new Request(new URL("/login.html", url), request)
      );
    }

    if (p === "/chat" || p === "/chat/") {
      return env.ASSETS.fetch(
        new Request(new URL("/index.html", url), request)
      );
    }

    if (p.startsWith("/u/")) {
      return env.ASSETS.fetch(
        new Request(new URL("/index.html", url), request)
      );
    }

    // images baar-baar download na ho (7 din cache)
    if (/^\/(avatar-\d+\.jpg|flags\/)/.test(p)) {
      const res = await env.ASSETS.fetch(request);
      if (!res.ok) return res;
      const out = new Response(res.body, res);
      out.headers.set("Cache-Control", "public, max-age=604800");
      return out;
    }

    return env.ASSETS.fetch(request);
  }
};
