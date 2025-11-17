import { jwtVerify } from "jose";

export async function info(request: Request, env: Env): Promise<Response> {
  // Extract auth_token cookie
  const cookieHeader = request.headers.get("Cookie");
  if (!cookieHeader) {
    return Response.json({ error: "No cookies found" }, { status: 401 });
  }

  const cookies = cookieHeader.split(";").reduce((acc, cookie) => {
    const [key, value] = cookie.trim().split("=");
    acc[key] = value;
    return acc;
  }, {} as Record<string, string>);

  const authToken = cookies.auth_token;
  if (!authToken) {
    return Response.json({ error: "No auth token found" }, { status: 401 });
  }

  // Verify JWT token
  const jwtSecret = env.JWT_SECRET;
  if (!jwtSecret) {
    return Response.json({ error: "Missing JWT secret" }, { status: 500 });
  }

  try {
    const secret = new TextEncoder().encode(jwtSecret);
    const { payload } = await jwtVerify(authToken, secret, {
      issuer: "https://auth-example.selcukcihan.workers.dev",
      audience: "https://auth-example.selcukcihan.workers.dev",
    });

    const email = payload.email as string | undefined;
    if (!email) {
      return Response.json({ error: "Email not found in token" }, { status: 401 });
    }

    return Response.json({ email });
  } catch (error) {
    return Response.json(
      { error: `Token verification failed: ${error instanceof Error ? error.message : String(error)}` },
      { status: 401 }
    );
  }
}
