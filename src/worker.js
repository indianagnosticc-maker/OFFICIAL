import { handleYuki, json } from "./yuki.js";
import { handleCoco } from "./coco.js";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const p = url.pathname;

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

    return env.ASSETS.fetch(request);
  }
};
