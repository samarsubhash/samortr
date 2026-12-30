import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";

/* Set test secret before importing app/env */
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

  /* ---- New CSRF + cross-user tests ---- */

  it("rejects state-changing request without CSRF header", async () => {
    const { cookies } = await registerAndAuth("Charlie", "charlie@example.com");

    const noCsrf = await request(app)
      .post("/api/v1/pages")
      .set("Cookie", cookies)
      .send({ title: "X" });  // no x-csrf-token header
    expect(noCsrf.status).toBe(403);
    expect(noCsrf.body.error.code).toBe("CSRF_INVALID");
  });

  it("rejects request with wrong CSRF token", async () => {
    const { cookies, csrf: aliceCsrf } = await registerAndAuth("Alice", "alice@example.com");

    const wrong = await request(app)
      .post("/api/v1/pages")
      .set("Cookie", cookies)
      .set("x-csrf-token", "wrong-token-value")
      .send({ title: "X" });
    expect(wrong.status).toBe(403);
    expect(wrong.body.error.code).toBe("CSRF_INVALID");
  });

  it("rejects request with mismatched CSRF token from another user", async () => {
    const { cookies: aliceCookies, csrf: aliceCsrf } = await registerAndAuth("Alice", "alice@example.com");
    const { csrf: bobCsrf } = await registerAndAuth("Bob", "bob@example.com");

    const cross = await request(app)
      .post("/api/v1/pages")
      .set("Cookie", aliceCookies)
      .set("x-csrf-token", bobCsrf)  // bob's token with alice's cookies
      .send({ title: "X" });
    expect(cross.status).toBe(403);
    expect(cross.body.error.code).toBe("CSRF_INVALID");
  });

  it("blocks cross-user task deletion (task belongs to another user)", async () => {
    const alice = await registerAndAuth("Alice", "alice@example.com");
    const bob = await registerAndAuth("Bob", "bob@example.com");

    const pageRes = await request(app)
      .post("/api/v1/pages")
      .set("Cookie", alice.cookies)
      .set("x-csrf-token", alice.csrf)
      .send({ title: "Alice's Page" });
    const pageId = pageRes.body.data.page._id;

    const taskRes = await request(app)
      .post("/api/v1/tasks")
      .set("Cookie", alice.cookies)
      .set("x-csrf-token", alice.csrf)
      .send({ title: "Alice's Task", pageId });
    const taskId = taskRes.body.data.task._id;

    // Bob attempts to delete Alice's task — should return 404 (task not in bob's context)
    const bobDelete = await request(app)
      .delete(`/api/v1/tasks/${taskId}`)
      .set("Cookie", bob.cookies)
      .set("x-csrf-token", bob.csrf);
    expect(bobDelete.status).toBe(404);
    expect(bobDelete.body.error.code).toBe("TASK_NOT_FOUND");
  });

  it("blocks cross-user task update (task belongs to another user)", async () => {
    const alice = await registerAndAuth("Alice", "alice@example.com");
    const bob = await registerAndAuth("Bob", "bob@example.com");

    const pageRes = await request(app)
      .post("/api/v1/pages")
      .set("Cookie", alice.cookies)
      .set("x-csrf-token", alice.csrf)
      .send({ title: "Alice's Page" });
    const pageId = pageRes.body.data.page._id;

    const taskRes = await request(app)
      .post("/api/v1/tasks")
      .set("Cookie", alice.cookies)
      .set("x-csrf-token", alice.csrf)
      .send({ title: "Alice's Task", pageId });
    const taskId = taskRes.body.data.task._id;

    // Bob attempts to update Alice's task — should return 404
    const bobUpdate = await request(app)
      .patch(`/api/v1/tasks/${taskId}`)
      .set("Cookie", bob.cookies)
      .set("x-csrf-token", bob.csrf)
      .send({ title: "Stale edit" });
    expect(bobUpdate.status).toBe(404);
    expect(bobUpdate.body.error.code).toBe("TASK_NOT_FOUND");
  });

  it("rejects moving a parent into its own grandchild (bidirectional cycle)", async () => {
    const alice = await registerAndAuth("Alice", "alice@example.com");

    const A = (await request(app)
      .post("/api/v1/pages")
      .set("Cookie", alice.cookies)
      .set("x-csrf-token", alice.csrf)
      .send({ title: "A" })).body.data.page._id;

    const B = (await request(app)
      .post("/api/v1/pages")
      .set("Cookie", alice.cookies)
      .set("x-csrf-token", alice.csrf)
      .send({ title: "B", parentId: A })).body.data.page._id;

    const C = (await request(app)
      .post("/api/v1/pages")
      .set("Cookie", alice.cookies)
      .set("x-csrf-token", alice.csrf)
      .send({ title: "C", parentId: B })).body.data.page._id;

    // A is root, B child of A, C child of B → try moving A to have parent C
    const moveAGrandchild = await request(app)
      .patch(`/api/v1/pages/${A}/move`)
      .set("Cookie", alice.cookies)
      .set("x-csrf-token", alice.csrf)
      .send({ parentId: C });
    expect(moveAGrandchild.status).toBe(400);
    expect(moveAGrandchild.body.error.code).toBe("CIRCULAR_HIERARCHY");
  });

  it("restores child to root when parent is still trashed", async () => {
    const alice = await registerAndAuth("Alice", "alice@example.com");

    // Create structure: A → B
    const A = (await request(app)
      .post("/api/v1/pages")
      .set("Cookie", alice.cookies)
      .set("x-csrf-token", alice.csrf)
      .send({ title: "A" })).body.data.page._id;

    const B = (await request(app)
      .post("/api/v1/pages")
      .set("Cookie", alice.cookies)
      .set("x-csrf-token", alice.csrf)
      .send({ title: "B", parentId: A })).body.data.page._id;

    // Trash A → cascades to B
    await request(app)
      .delete(`/api/v1/pages/${A}`)
      .set("Cookie", alice.cookies)
      .set("x-csrf-token", alice.csrf);

    // Now try restoring B only (not A)
    const restoreB = await request(app)
      .patch(`/api/v1/pages/${B}/restore`)
      .set("Cookie", alice.cookies)
      .set("x-csrf-token", alice.csrf);
    expect(restoreB.status).toBe(200);
    // A is still trashed, so B becomes root (parentId null)
    expect(restoreB.body.data.page.parentId).toBeNull();
  });

  it("trashes descendants when parent is trashed", async () => {
    const alice = await registerAndAuth("Alice", "alice@example.com");

    const A = (await request(app)
      .post("/api/v1/pages")
      .set("Cookie", alice.cookies)
      .set("x-csrf-token", alice.csrf)
      .send({ title: "A" })).body.data.page._id;

    const B = (await request(app)
      .post("/api/v1/pages")
      .set("Cookie", alice.cookies)
      .set("x-csrf-token", alice.csrf)
      .send({ title: "B", parentId: A })).body.data.page._id;

    const C = (await request(app)
      .post("/api/v1/pages")
      .set("Cookie", alice.cookies)
      .set("x-csrf-token", alice.csrf)
      .send({ title: "C", parentId: B })).body.data.page._id;

    // Trash A → should also trash B and C
    const trashed = await request(app)
      .delete(`/api/v1/pages/${A}`)
      .set("Cookie", alice.cookies)
      .set("x-csrf-token", alice.csrf);
    expect(trashed.status).toBe(200);

    // List all trashed pages
    const list = await request(app)
      .get("/api/v1/pages?trashed=true")
      .set("Cookie", alice.cookies);
    expect(list.body.data.pages).toHaveLength(3); // A, B, C
  });

  it("creates task with valid due date", async () => {
    const alice = await registerAndAuth("Alice", "alice@example.com");

    const pageId = (await request(app)
      .post("/api/v1/pages")
      .set("Cookie", alice.cookies)
      .set("x-csrf-token", alice.csrf)
      .send({ title: "Test Page" })).body.data.page._id;

    // Valid future date (within next 10 years)
    const future = new Date();
    future.setFullYear(future.getFullYear() + 5);
    const validTask = await request(app)
      .post("/api/v1/tasks")
      .set("Cookie", alice.cookies)
      .set("x-csrf-token", alice.csrf)
      .send({ title: "Valid task", dueDate: future.toISOString(), pageId });
    expect(validTask.status).toBe(201);
  });
});