import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";

// Set test secret before importing app/env
process.env.JWT_SECRET = "test-jwt-secret-key-for-isolated-vitest-runs-only";
process.env.NODE_ENV = "test";

const { createApp } = await import("../src/app.js");

let mongoServer: MongoMemoryServer;
const app = createApp();

function extractCsrf(cookies: string[]): string {
  const csrfCookie = cookies.find((c) => c.startsWith("notely_csrf="));
  if (!csrfCookie) return "";
  return csrfCookie.split(";")[0].split("=")[1] ?? "";
}

async function registerAndAuth(name: string, email: string) {
  const res = await request(app).post("/api/v1/auth/register").send({
    name,
    email,
    password: "Password123",
    confirmPassword: "Password123",
  });
  const cookies = res.headers["set-cookie"] as unknown as string[];
  return {
    res,
    cookies,
    csrf: extractCsrf(cookies),
  };
}

describe("Notely API Integration Tests", () => {
  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri());
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  beforeEach(async () => {
    const collections = mongoose.connection.collections;
    for (const key of Object.keys(collections)) {
      await collections[key].deleteMany({});
    }
  });

  it("registers a user, prevents duplicate emails, and protects /auth/me", async () => {
    const unauth = await request(app).get("/api/v1/auth/me");
    expect(unauth.status).toBe(401);

    const { res, cookies } = await registerAndAuth("Alice", "alice@example.com");
    expect(res.status).toBe(201);
    expect(res.body.data.user.passwordHash).toBeUndefined();

    const dup = await request(app).post("/api/v1/auth/register").send({
      name: "Alice Two",
      email: "alice@example.com",
      password: "Password123",
      confirmPassword: "Password123",
    });
    expect(dup.status).toBe(409);

    const me = await request(app).get("/api/v1/auth/me").set("Cookie", cookies);
    expect(me.status).toBe(200);
    expect(me.body.data.user.email).toBe("alice@example.com");
  });

  it("rejects invalid login credentials and accepts valid login", async () => {
    await registerAndAuth("Bob", "bob@example.com");

    const bad = await request(app).post("/api/v1/auth/login").send({
      email: "bob@example.com",
      password: "WrongPassword1",
    });
    expect(bad.status).toBe(401);

    const ok = await request(app).post("/api/v1/auth/login").send({
      email: "bob@example.com",
      password: "Password123",
    });
    expect(ok.status).toBe(200);
  });

  it("enforces page ownership, optimistic versioning, and prevents circular nesting", async () => {
    const alice = await registerAndAuth("Alice", "alice@example.com");
    const bob = await registerAndAuth("Bob", "bob@example.com");

    const rootRes = await request(app)
      .post("/api/v1/pages")
      .set("Cookie", alice.cookies)
      .set("x-csrf-token", alice.csrf)
      .send({ title: "Root" });
    expect(rootRes.status).toBe(201);
    const rootId = rootRes.body.data.page._id;

    // Bob cannot read Alice's page
    const bobRead = await request(app)
      .get(`/api/v1/pages/${rootId}`)
      .set("Cookie", bob.cookies);
    expect(bobRead.status).toBe(404);

    // Create child under root
    const childRes = await request(app)
      .post("/api/v1/pages")
      .set("Cookie", alice.cookies)
      .set("x-csrf-token", alice.csrf)
      .send({ title: "Child", parentId: rootId });
    expect(childRes.status).toBe(201);
    const childId = childRes.body.data.page._id;

    // Moving root inside its own child must fail
    const circular = await request(app)
      .patch(`/api/v1/pages/${rootId}/move`)
      .set("Cookie", alice.cookies)
      .set("x-csrf-token", alice.csrf)
      .send({ parentId: childId });
    expect(circular.status).toBe(400);
    expect(circular.body.error.code).toBe("CIRCULAR_HIERARCHY");

    // Optimistic version conflict returns 409
    const edit1 = await request(app)
      .patch(`/api/v1/pages/${rootId}`)
      .set("Cookie", alice.cookies)
      .set("x-csrf-token", alice.csrf)
      .send({ title: "Root v2", expectedVersion: 1 });
    expect(edit1.status).toBe(200);
    expect(edit1.body.data.page.version).toBe(2);

    const stale = await request(app)
      .patch(`/api/v1/pages/${rootId}`)
      .set("Cookie", alice.cookies)
      .set("x-csrf-token", alice.csrf)
      .send({ title: "Stale edit", expectedVersion: 1 });
    expect(stale.status).toBe(409);
  });

  it("supports trash, restore, task updates, and search ownership isolation", async () => {
    const alice = await registerAndAuth("Alice", "alice@example.com");
    const bob = await registerAndAuth("Bob", "bob@example.com");

    const pageRes = await request(app)
      .post("/api/v1/pages")
      .set("Cookie", alice.cookies)
      .set("x-csrf-token", alice.csrf)
      .send({
        title: "Secret Roadmap",
        content: {
          type: "doc",
          content: [{ type: "paragraph", content: [{ type: "text", text: "Confidential alpha launch" }] }],
        },
      });
    const pageId = pageRes.body.data.page._id;

    // Search isolation: Alice finds it, Bob does not
    const aliceSearch = await request(app)
      .get("/api/v1/search?q=Confidential")
      .set("Cookie", alice.cookies);
    expect(aliceSearch.body.data.results).toHaveLength(1);

    const bobSearch = await request(app)
      .get("/api/v1/search?q=Confidential")
      .set("Cookie", bob.cookies);
    expect(bobSearch.body.data.results).toHaveLength(0);

    // Trash & restore
    const trashed = await request(app)
      .delete(`/api/v1/pages/${pageId}`)
      .set("Cookie", alice.cookies)
      .set("x-csrf-token", alice.csrf);
    expect(trashed.status).toBe(200);

    const restored = await request(app)
      .patch(`/api/v1/pages/${pageId}/restore`)
      .set("Cookie", alice.cookies)
      .set("x-csrf-token", alice.csrf);
    expect(restored.status).toBe(200);
    expect(restored.body.data.page.deletedAt).toBeNull();

    // Create and complete task
    const taskRes = await request(app)
      .post("/api/v1/tasks")
      .set("Cookie", alice.cookies)
      .set("x-csrf-token", alice.csrf)
      .send({ title: "Ship MVP", priority: "high", pageId });
    expect(taskRes.status).toBe(201);
    const taskId = taskRes.body.data.task._id;

    const doneRes = await request(app)
      .patch(`/api/v1/tasks/${taskId}`)
      .set("Cookie", alice.cookies)
      .set("x-csrf-token", alice.csrf)
      .send({ status: "completed" });
    expect(doneRes.status).toBe(200);
    expect(doneRes.body.data.task.status).toBe("completed");
  });
});
