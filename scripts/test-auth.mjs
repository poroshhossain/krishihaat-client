/**
 * End-to-end smoke test for the single Better Auth instance hosted on
 * krishihaat-server. Start the server first (npm run dev), then run:
 *
 *   npm run test:auth
 *
 * Override AUTH_BASE_URL, API_BASE_URL / CLIENT_URL to target other
 * environments (e.g. the Next.js /api/auth/* proxy).
 */
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createRemoteJWKSet, jwtVerify } from "jose";

/** Reads local server settings so JWT issuer/audience checks match its config. */
const loadServerEnv = () => {
  const path = fileURLToPath(new URL("../../krishihaat-server/.env", import.meta.url));
  if (!existsSync(path)) return {};
  return Object.fromEntries(
    readFileSync(path, "utf8")
      .split(/\r?\n/)
      .filter((line) => line && !line.startsWith("#") && line.includes("="))
      .map((line) => {
        const index = line.indexOf("=");
        return [line.slice(0, index).trim(), line.slice(index + 1).trim()];
      }),
  );
};

const serverEnv = loadServerEnv();
const BASE = (process.env.AUTH_BASE_URL ?? "http://127.0.0.1:5000").replace(/\/$/, "");
const API = (process.env.API_BASE_URL ?? `${BASE}/api`).replace(/\/$/, "");
const CLIENT_URL = process.env.CLIENT_URL ?? serverEnv.CLIENT_URL ?? "http://localhost:3000";
const JWT_ISSUER = process.env.AUTH_JWT_ISSUER ?? serverEnv.AUTH_JWT_ISSUER ?? serverEnv.AUTH_BASE_URL ?? BASE;
const JWT_AUDIENCE = process.env.AUTH_JWT_AUDIENCE ?? serverEnv.AUTH_JWT_AUDIENCE ?? JWT_ISSUER;
// Matches the server's passwordPolicy (uppercase + lowercase, >= 6 chars).
const PASSWORD = "Password1234";
const SESSION_COOKIE = /krishihaat\.session_token|better-auth\.session_token/;

const cookieFrom = (response) =>
  (response.headers.getSetCookie?.() ?? [])
    .map((value) => value.split(";")[0])
    .join("; ");

async function request(path, { method = "GET", body, cookie, token } = {}) {
  const headers = { origin: CLIENT_URL, accept: "application/json" };
  if (body) headers["content-type"] = "application/json";
  if (cookie) headers.cookie = cookie;
  if (token) headers.authorization = `Bearer ${token}`;
  return fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
    redirect: "manual",
  });
}

const tag = Date.now();
const suffix = `${tag}@example.com`;
const registerBody = (email, extra = {}) => ({
  name: "QA User",
  email,
  password: PASSWORD,
  phone: "01700000001",
  district: "Dhaka",
  ...extra,
});

try {
  let health = await fetch(`${BASE}/api/health`);
  if (health.status === 404) {
    // The Next.js /api/auth proxy has no /api/health route; use its auth endpoint.
    health = await fetch(`${BASE}/api/auth/get-session`);
  }
  assert.equal(health.status, 200, "server must be running");
  console.log("server health: PASS");

  // 1. Buyer registration with public fields only.
  const buyerEmail = `buyer-${suffix}`;
  const signup = await request("/api/auth/sign-up/email", {
    method: "POST",
    body: registerBody(buyerEmail, { role: "user" }),
  });
  const signupBody = await signup.json();
  assert.equal(signup.status, 200, JSON.stringify(signupBody));
  const buyerCookie = cookieFrom(signup);
  assert.match(buyerCookie, SESSION_COOKIE, "signup did not set a session cookie");
  assert.equal(signupBody.user.role, "user");
  assert.equal(signupBody.user.isVerified, false);
  console.log("registration: PASS");

  // 2. Session retrieval persists across requests.
  const sessionResponse = await request("/api/auth/get-session", { cookie: buyerCookie });
  const session = await sessionResponse.json();
  assert.equal(session?.user?.email, buyerEmail);
  assert.equal(session?.user?.role, "user");
  console.log("session retrieval: PASS");

  // 3. JWT + JWKS verification and protected REST API access.
  const tokenResponse = await request("/api/auth/token", { cookie: buyerCookie });
  const tokenBody = await tokenResponse.json();
  assert.equal(tokenResponse.status, 200, JSON.stringify(tokenBody));
  assert.ok(tokenBody.token, "no JWT returned");
  const jwksResponse = await fetch(`${BASE}/api/auth/jwks`);
  assert.equal(jwksResponse.status, 200);
  const { payload } = await jwtVerify(
    tokenBody.token,
    createRemoteJWKSet(new URL(`${BASE}/api/auth/jwks`)),
    {
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
      algorithms: ["EdDSA"],
    },
  );
  assert.equal(payload.email, buyerEmail);
  assert.ok(payload.sub, "JWT missing sub claim");
  const me = await fetch(`${API}/users/me`, {
    headers: { origin: CLIENT_URL, authorization: `Bearer ${tokenBody.token}` },
  });
  assert.equal(me.status, 200, "JWT must authorize REST API requests");
  assert.equal((await me.json()).email, buyerEmail);
  const unauth = await fetch(`${API}/users/me`, { headers: { origin: CLIENT_URL } });
  assert.equal(unauth.status, 401, "protected REST API must reject anonymous requests");
  console.log("JWT + JWKS verification: PASS");

  // 4. Public registration cannot create an admin.
  const adminAttempt = await request("/api/auth/sign-up/email", {
    method: "POST",
    body: registerBody(`admin-${suffix}`, { role: "admin" }),
  });
  const adminBody = await adminAttempt.json();
  assert.equal(adminAttempt.status, 200, JSON.stringify(adminBody));
  assert.equal(adminBody.user.role, "user");
  console.log("admin registration blocked: PASS");

  // 5. Operator registration stays unverified.
  const operatorSignup = await request("/api/auth/sign-up/email", {
    method: "POST",
    body: registerBody(`operator-${suffix}`, {
      district: "Rajshahi",
      role: "operator",
      farmName: "QA Farm",
    }),
  });
  const operatorBody = await operatorSignup.json();
  assert.equal(operatorSignup.status, 200, JSON.stringify(operatorBody));
  assert.equal(operatorBody.user.role, "operator");
  assert.equal(operatorBody.user.isVerified, false);
  console.log("operator defaults: PASS");

  // 6. Duplicate email is rejected cleanly.
  const duplicate = await request("/api/auth/sign-up/email", {
    method: "POST",
    body: registerBody(buyerEmail),
  });
  assert.ok(duplicate.status >= 400 && duplicate.status < 500, "duplicate email must fail");
  const duplicateBody = await duplicate.json().catch(() => ({}));
  assert.ok(duplicateBody?.message || duplicateBody?.error?.message, "duplicate email must include an error message");
  console.log("duplicate email handling: PASS");

  // 7. Invalid credentials are rejected.
  const badLogin = await request("/api/auth/sign-in/email", {
    method: "POST",
    body: { email: buyerEmail, password: "definitely-wrong" },
  });
  assert.ok(badLogin.status >= 400 && badLogin.status < 500, "invalid credentials must fail");
  console.log("invalid credentials: PASS");

  // 8. Users cannot promote themselves after registration.
  // The update-user hook rejects privileged fields; `isVerified` also has
  // input: false and is rejected by Better Auth's schema validation.
  const escalation = await request("/api/auth/update-user", {
    method: "POST",
    cookie: buyerCookie,
    body: { role: "admin" },
  });
  assert.equal(escalation.status, 403, "role escalation must be rejected");
  const verificationEscalation = await request("/api/auth/update-user", {
    method: "POST",
    cookie: buyerCookie,
    body: { isVerified: true },
  });
  assert.equal(verificationEscalation.status, 400, "isVerified must be rejected from user updates");
  const afterEscalation = await (await request("/api/auth/get-session", { cookie: buyerCookie })).json();
  assert.equal(afterEscalation?.user?.role, "user");
  assert.equal(afterEscalation?.user?.isVerified, false);
  console.log("self-promotion blocked: PASS");

  // 9. Login issues a new session.
  const login = await request("/api/auth/sign-in/email", {
    method: "POST",
    body: { email: buyerEmail, password: PASSWORD },
  });
  assert.equal(login.status, 200, JSON.stringify(await login.json().catch(() => ({}))));
  const loginCookie = cookieFrom(login);
  assert.match(loginCookie, SESSION_COOKIE);
  console.log("login: PASS");

  // 10. Logout invalidates the session.
  const signout = await request("/api/auth/sign-out", { method: "POST", cookie: loginCookie });
  assert.equal(signout.status, 200);
  const afterLogout = await (await request("/api/auth/get-session", { cookie: loginCookie })).json();
  assert.equal(afterLogout?.user ?? null, null);
  console.log("logout: PASS");

  console.log("ALL AUTH TESTS PASSED");
} catch (error) {
  console.error("AUTH TEST FAILED:", error);
  process.exitCode = 1;
}
