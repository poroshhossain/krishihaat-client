/**
 * End-to-end smoke test for the single Better Auth instance hosted on
 * krishihaat-server. Start the server first (npm run dev), then run:
 *
 *   npm run test:auth
 *
 * Override AUTH_BASE_URL / CLIENT_URL to target other environments.
 */
import assert from "node:assert/strict";
import { createRemoteJWKSet, jwtVerify } from "jose";

const BASE = (process.env.AUTH_BASE_URL ?? "http://127.0.0.1:5000").replace(/\/$/, "");
const CLIENT_URL = process.env.CLIENT_URL ?? "http://localhost:3000";

const cookieFrom = (response) =>
  (response.headers.getSetCookie?.() ?? [])
    .map((value) => value.split(";")[0])
    .join("; ");

async function request(path, { method = "GET", body, cookie } = {}) {
  const headers = { origin: CLIENT_URL, accept: "application/json" };
  if (body) headers["content-type"] = "application/json";
  if (cookie) headers.cookie = cookie;
  return fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
    redirect: "manual",
  });
}

const tag = Date.now();
const suffix = `${tag}@example.com`;

try {
  const health = await fetch(`${BASE}/api/health`);
  assert.equal(health.status, 200, "server must be running");
  console.log("server health: PASS");

  // 1. Buyer registration with public fields only.
  const buyerEmail = `buyer-${suffix}`;
  const signup = await request("/api/auth/sign-up/email", {
    method: "POST",
    body: {
      name: "QA Buyer",
      email: buyerEmail,
      password: "password1234",
      phone: "01700000001",
      district: "Dhaka",
      role: "user",
    },
  });
  const signupBody = await signup.json();
  assert.equal(signup.status, 200, JSON.stringify(signupBody));
  const buyerCookie = cookieFrom(signup);
  assert.match(buyerCookie, /better-auth\.session_token/, "signup did not set a session cookie");
  assert.equal(signupBody.user.role, "user");
  assert.equal(signupBody.user.isVerified, false);
  console.log("registration: PASS");

  // 2. Session retrieval persists across requests.
  const sessionResponse = await request("/api/auth/get-session", { cookie: buyerCookie });
  const session = await sessionResponse.json();
  assert.equal(session?.user?.email, buyerEmail);
  assert.equal(session?.user?.role, "user");
  console.log("session retrieval: PASS");

  // 3. JWT + JWKS verification using the server's own settings.
  const tokenResponse = await request("/api/auth/token", { cookie: buyerCookie });
  const tokenBody = await tokenResponse.json();
  assert.equal(tokenResponse.status, 200, JSON.stringify(tokenBody));
  assert.ok(tokenBody.token, "no JWT returned");
  const jwksResponse = await fetch(`${BASE}/api/auth/jwks`);
  assert.equal(jwksResponse.status, 200);
  const { payload } = await jwtVerify(tokenBody.token, createRemoteJWKSet(new URL(`${BASE}/api/auth/jwks`)), {
    issuer: BASE,
    audience: BASE,
    algorithms: ["EdDSA"],
  });
  assert.equal(payload.email, buyerEmail);
  assert.ok(payload.sub, "JWT missing sub claim");
  console.log("JWT + JWKS verification: PASS");

  // 4. Public registration cannot create an admin.
  const adminAttempt = await request("/api/auth/sign-up/email", {
    method: "POST",
    body: {
      name: "QA Admin Attempt",
      email: `admin-${suffix}`,
      password: "password1234",
      phone: "01700000002",
      district: "Dhaka",
      role: "admin",
    },
  });
  const adminBody = await adminAttempt.json();
  assert.equal(adminAttempt.status, 200, JSON.stringify(adminBody));
  assert.equal(adminBody.user.role, "user");
  console.log("admin registration blocked: PASS");

  // 5. Operator registration stays unverified.
  const operatorSignup = await request("/api/auth/sign-up/email", {
    method: "POST",
    body: {
      name: "QA Operator",
      email: `operator-${suffix}`,
      password: "password1234",
      phone: "01700000003",
      district: "Rajshahi",
      role: "operator",
      farmName: "QA Farm",
    },
  });
  const operatorBody = await operatorSignup.json();
  assert.equal(operatorSignup.status, 200, JSON.stringify(operatorBody));
  assert.equal(operatorBody.user.role, "operator");
  assert.equal(operatorBody.user.isVerified, false);
  console.log("operator defaults: PASS");

  // 6. Duplicate email is rejected cleanly.
  const duplicate = await request("/api/auth/sign-up/email", {
    method: "POST",
    body: { name: "QA Duplicate", email: buyerEmail, password: "password1234" },
  });
  assert.ok(duplicate.status >= 400 && duplicate.status < 500, "duplicate email must fail");
  const duplicateBody = await duplicate.json().catch(() => ({}));
  assert.ok(duplicateBody?.error?.message, "duplicate email must include an error message");
  console.log("duplicate email handling: PASS");

  // 7. Invalid credentials are rejected.
  const badLogin = await request("/api/auth/sign-in/email", {
    method: "POST",
    body: { email: buyerEmail, password: "definitely-wrong" },
  });
  assert.ok(badLogin.status >= 400 && badLogin.status < 500, "invalid credentials must fail");
  console.log("invalid credentials: PASS");

  // 8. Users cannot promote themselves after registration.
  const escalation = await request("/api/auth/update-user", {
    method: "POST",
    cookie: buyerCookie,
    body: { role: "admin", isVerified: true },
  });
  assert.equal(escalation.status, 200, JSON.stringify(await escalation.json().catch(() => ({}))));
  const afterEscalation = await (await request("/api/auth/get-session", { cookie: buyerCookie })).json();
  assert.equal(afterEscalation?.user?.role, "user");
  assert.equal(afterEscalation?.user?.isVerified, false);
  console.log("self-promotion blocked: PASS");

  // 9. Login issues a new session.
  const login = await request("/api/auth/sign-in/email", {
    method: "POST",
    body: { email: buyerEmail, password: "password1234" },
  });
  assert.equal(login.status, 200, JSON.stringify(await login.json().catch(() => ({}))));
  const loginCookie = cookieFrom(login);
  assert.match(loginCookie, /better-auth\.session_token/);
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
