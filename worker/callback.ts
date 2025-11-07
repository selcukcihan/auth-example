import { decodeJwt } from "jose";

export async function callback(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const error = url.searchParams.get("error");

  // Handle OAuth errors
  if (error) {
    return new Response(`OAuth error: ${error}`, { status: 400 });
  }

  // Check if authorization code is present
  if (!code) {
    return new Response("Missing authorization code", { status: 400 });
  }

  // Get environment variables

  const clientId = env.GOOGLE_CLIENT_ID;
  const clientSecret = env.GOOGLE_CLIENT_SECRET;
  const redirectUri = env.OAUTH_REDIRECT_URI;

  if (!clientId || !clientSecret || !redirectUri) {
    return new Response("Missing required environment variables", { status: 500 });
  }

  // Exchange authorization code for tokens
  const tokenUrl = "https://oauth2.googleapis.com/token";
  const tokenResponse = await fetch(tokenUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      grant_type: "authorization_code",
    }),
  });

  if (!tokenResponse.ok) {
    const errorText = await tokenResponse.text();
    return new Response(`Failed to exchange code for tokens: ${errorText}`, { 
      status: tokenResponse.status 
    });
  }

  const tokenData = (await tokenResponse.json()) as { id_token?: string; access_token?: string; token_type?: string };
  const idToken = tokenData.id_token;

  if (!idToken) {
    return new Response("No ID token in response", { status: 500 });
  }

  // Decode the ID token to extract user information
  try {
    const decodedToken = decodeJwt(idToken);
    const email = decodedToken.email as string | undefined;

    if (!email) {
      return new Response("Email not found in ID token", { status: 500 });
    }
    console.log(email);

    // Return the email address
    return new Response(JSON.stringify({ email }), {
      headers: {
        "Content-Type": "application/json",
      },
    });
  } catch (error) {
    return new Response(`Failed to decode ID token: ${error instanceof Error ? error.message : String(error)}`, { 
      status: 500 
    });
  }
}
