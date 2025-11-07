export async function login(_request: Request, env: Env): Promise<Response> {
  const clientId = env.GOOGLE_CLIENT_ID;
  const redirectUri = env.OAUTH_REDIRECT_URI;

  if (!clientId || !redirectUri) {
    return new Response("Missing required environment variables", { status: 500 });
  }
  console.log(clientId, redirectUri);

  // Build Google OAuth URL
  const googleAuthUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  googleAuthUrl.searchParams.set("client_id", clientId);
  googleAuthUrl.searchParams.set("redirect_uri", redirectUri);
  googleAuthUrl.searchParams.set("response_type", "code");
  googleAuthUrl.searchParams.set("scope", "openid email profile");
  googleAuthUrl.searchParams.set("access_type", "offline");
  googleAuthUrl.searchParams.set("prompt", "consent");

  // Redirect to Google OAuth endpoint
  return Response.redirect(googleAuthUrl.toString(), 302);
}