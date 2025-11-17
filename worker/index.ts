import { login } from "./login";
import { callback } from "./callback";
import { info } from "./info";

export default {
  fetch(request, env: Env) {
    const url = new URL(request.url);
    console.log(request.url);

    if (url.pathname.startsWith("/api/info")) {
      return info(request, env);
    }
    if (url.pathname.startsWith("/api/")) {
      return Response.json({
        name: "Cloudflare",
      });
    }
    if (url.pathname.startsWith("/auth/login")) {
      return login(request, env);
    }
    if (url.pathname.startsWith("/auth/callback")) {
      return callback(request, env);
    }
    return new Response(null, { status: 404 });
  },
} satisfies ExportedHandler<Env>;
