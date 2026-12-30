const test = require("node:test");
const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");

process.env.NODE_ENV = "test";
process.env.USE_DEV_BYPASS = "false";

const app = require("../app");

test("health endpoint returns the API status", async (t) => {
  const server = app.listen(0);
  t.after(() => server.close());

  const response = await fetch(`http://127.0.0.1:${server.address().port}/`);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    status: "success",
    success: true,
    message: "NutriTrack API berjalan",
  });
  assert.equal(response.headers.get("x-powered-by"), null);
  assert.equal(response.headers.get("x-content-type-options"), "nosniff");
  assert.ok(response.headers.get("content-security-policy"));
});

test("all protected API routes reject missing Firebase tokens", async (t) => {
  const server = app.listen(0);
  t.after(() => server.close());

  const protectedRoutes = [
    ["/api/profile", "GET"],
    ["/api/auth/sync", "POST"],
    ["/api/makanan", "GET"],
    ["/api/makanan/food-id", "GET"],
    ["/api/makanan", "POST"],
    ["/api/makanan/food-id", "PUT"],
    ["/api/makanan/food-id", "DELETE"],
    ["/api/riwayat", "GET"],
    ["/api/riwayat", "POST"],
    ["/api/riwayat/history-id", "DELETE"],
  ];

  for (const [route, method] of protectedRoutes) {
    const response = await fetch(
      `http://127.0.0.1:${server.address().port}${route}`,
      { method }
    );
    assert.equal(response.status, 401, `${method} ${route}`);
    assert.equal(
      response.headers.get("content-type").includes("application/json"),
      true
    );
    assert.equal((await response.json()).success, false);
  }

});

test("unknown endpoints return a consistent JSON 404", async (t) => {
  const server = app.listen(0);
  t.after(() => server.close());

  const response = await fetch(
    `http://127.0.0.1:${server.address().port}/api/unknown`
  );
  assert.equal(response.status, 404);
  assert.equal((await response.json()).success, false);
});

test("malformed JSON returns a consistent client error", async (t) => {
  const server = app.listen(0);
  t.after(() => server.close());

  const response = await fetch(
    `http://127.0.0.1:${server.address().port}/api/auth/sync`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{",
    }
  );
  assert.equal(response.status, 400);
  const body = await response.json();
  assert.equal(body.success, false);
  assert.equal(body.message, "Format JSON request tidak valid");
});

test("production refuses to start with the development authentication bypass", () => {
  const result = spawnSync(
    process.execPath,
    ["-e", "require('./src/config/runtime')"],
    {
      cwd: process.cwd(),
      env: {
        ...process.env,
        NODE_ENV: "production",
        CORS_ORIGIN: "https://api.example.com",
        USE_DEV_BYPASS: "true",
      },
      encoding: "utf8",
    }
  );

  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /USE_DEV_BYPASS/);
});

test("production requires an explicit CORS origin allowlist", () => {
  const result = spawnSync(
    process.execPath,
    ["-e", "require('./src/config/runtime')"],
    {
      cwd: process.cwd(),
      env: {
        ...process.env,
        NODE_ENV: "production",
        CORS_ORIGIN: "",
        USE_DEV_BYPASS: "false",
      },
      encoding: "utf8",
    }
  );

  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /CORS_ORIGIN wajib/);
});

test("CORS rejects values that contain paths instead of origins", () => {
  const result = spawnSync(
    process.execPath,
    ["-e", "require('./src/config/runtime')"],
    {
      cwd: process.cwd(),
      env: {
        ...process.env,
        NODE_ENV: "test",
        CORS_ORIGIN: "https://api.example.com/path",
      },
      encoding: "utf8",
    }
  );

  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /origin HTTP\(S\), tanpa path/);
});

test("proxy trust accepts only explicit non-negative hop counts", () => {
  const invalidProxySetting = spawnSync(
    process.execPath,
    ["-e", "require('./src/config/runtime')"],
    {
      cwd: process.cwd(),
      env: {
        ...process.env,
        NODE_ENV: "test",
        TRUST_PROXY_HOPS: "true",
      },
      encoding: "utf8",
    }
  );
  assert.notEqual(invalidProxySetting.status, 0);
  assert.match(invalidProxySetting.stderr, /TRUST_PROXY_HOPS/);

  const validProxySetting = spawnSync(
    process.execPath,
    [
      "-e",
      "const app=require('./app'); if(app.get('trust proxy')!==1) process.exit(1)",
    ],
    {
      cwd: process.cwd(),
      env: {
        ...process.env,
        NODE_ENV: "test",
        TRUST_PROXY_HOPS: "1",
      },
      encoding: "utf8",
    }
  );
  assert.equal(validProxySetting.status, 0, validProxySetting.stderr);
});
