import test from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";

process.env.DATABASE_URL ??= "postgres://localhost/pop_figure_test";
process.env.BETTER_AUTH_URL ??= "http://localhost:3000";
process.env.BETTER_AUTH_SECRET ??= randomBytes(32).toString("base64url");
process.env.BETTER_AUTH_API_KEY ??= randomBytes(32).toString("base64url");

const [{ app, validateFigure, normalizeFigure }, { auth }] = await Promise.all([
  import("../src/server.js"),
  import("../src/auth.js")
]);

test("validates and normalizes screenshot-shaped records", () => {
  const figure = {
    popNumber: "06",
    name: " Peggy Schuyler ",
    releaseYear: 2021,
    category: "Broadway",
    franchise: "Hamilton"
  };
  assert.equal(validateFigure(figure), null);
  assert.deepEqual(normalizeFigure(figure), { ...figure, name: "Peggy Schuyler" });
});

test("rejects malformed pop numbers", () => {
  assert.equal(
    validateFigure({ popNumber: "A6", name: "Example", releaseYear: 2021, category: "X", franchise: "Y" }),
    "popNumber must contain digits only"
  );
});

test("keeps health and login public while protecting figure routes", async (t) => {
  const getSession = auth.api.getSession;
  auth.api.getSession = async () => null;
  t.after(() => {
    auth.api.getSession = getSession;
  });

  const server = app.listen(0);
  t.after(() => new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
  }));
  await new Promise((resolve) => server.once("listening", resolve));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  const health = await fetch(`${baseUrl}/health`);
  assert.equal(health.status, 200);
  assert.deepEqual(await health.json(), { status: "ok" });

  const figures = await fetch(`${baseUrl}/figures`);
  assert.equal(figures.status, 401);
  assert.deepEqual(await figures.json(), { error: "Authentication required" });

  const login = await fetch(`${baseUrl}/login`);
  assert.equal(login.status, 200);
  const loginPage = await login.text();
  assert.match(loginPage, /Sign in/);
  assert.match(loginPage, /Sign up/);
});
