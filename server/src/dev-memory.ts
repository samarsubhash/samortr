import bcrypt from "bcryptjs";
import { MongoMemoryServer } from "mongodb-memory-server";
import { createApp } from "./app.js";
import { connectDatabase, disconnectDatabase } from "./config/db.js";
import { env } from "./config/env.js";
import { Page } from "./models/Page.js";
import { Task } from "./models/Task.js";
import { User } from "./models/User.js";
import { extractPlainText } from "./utils/plainText.js";

function docWithParagraph(text: string) {
  return {
    type: "doc",
    content: [{ type: "paragraph", content: [{ type: "text", text }] }],
  };
}

async function seedDemoWorkspace() {
  const email = "demo@notely.local";
  const passwordHash = await bcrypt.hash("NotelyDev123", 12);
  const user = await User.create({
    name: "Alex Morgan",
    email,
    passwordHash,
  });

  const create = (
    title: string,
    icon: string,
    text: string,
    parentId: typeof user._id | null = null,
    isFavorite = false
  ) => {
    const content = docWithParagraph(text);
    return Page.create({
      ownerId: user._id,
      parentId,
      title,
      icon,
      content,
      plainText: extractPlainText(content),
      isFavorite,
    });
  };

  const design = await create(
    "Product Design",
    "sparkles",
    "Visual system, research synthesis, and interface direction for Notely.",
    null,
    true
  );
  await create(
    "Design System",
    "compass",
    "Warm paper (#F6F4EE), ink borders (#1E1F22), capsule gauges, and obsidian dark mode.",
    design._id
  );
  await create(
    "Research Notes",
    "book",
    "User interviews highlighting the friction of juggling notes, specs, and tasks across separate apps.",
    design._id
  );
  await create(
    "User Personas",
    "target",
    "Primary personas: CS students, indie developers, and product-minded engineers.",
    design._id
  );

  const eng = await create(
    "Engineering",
    "code",
    "Backend architecture, REST contracts, and sprint milestones.",
    null,
    true
  );
  await create(
    "API Documentation",
    "file-text",
    "Versioned /api/v1 endpoints covering auth, pages, search, tasks, and dashboard aggregation.",
    eng._id
  );
  await create(
    "Architecture Decisions",
    "lightbulb",
    "HttpOnly JWT cookies with double-submit CSRF tokens and optimistic document versioning.",
    eng._id
  );
  await create(
    "Sprint Planning",
    "rocket",
    "Current focus: finalize integration tests, run Code0 reviews, and polish mobile drawer.",
    eng._id
  );

  const personal = await create(
    "Personal",
    "folder",
    "Weekly goals, reflections, and reading queue."
  );
  await create(
    "Weekly Goals",
    "target",
    "Complete technical assessment, record walkthrough, and review interview talking points.",
    personal._id
  );
  await create(
    "Reading List",
    "book",
    "Designing Data-Intensive Applications, Refactoring UI, The Design of Everyday Things.",
    personal._id
  );

  const now = Date.now();
  await Task.insertMany([
    {
      ownerId: user._id,
      pageId: eng._id,
      title: "Run Code0 security review on auth middleware",
      status: "in_progress",
      priority: "high",
      dueDate: new Date(now + 2 * 86_400_000),
    },
    {
      ownerId: user._id,
      pageId: design._id,
      title: "Capture light & dark theme screenshots for README",
      status: "todo",
      priority: "medium",
      dueDate: new Date(now + 4 * 86_400_000),
    },
    {
      ownerId: user._id,
      pageId: eng._id,
      title: "Implement optimistic concurrency in autosave hook",
      status: "completed",
      priority: "high",
      dueDate: new Date(now - 86_400_000),
    },
  ]);

  console.log("[notely-dev] Seeded demo user: demo@notely.local / NotelyDev123");
}

async function startDevMemory() {
  const mongo = await MongoMemoryServer.create();
  await connectDatabase(mongo.getUri());
  await seedDemoWorkspace();

  const app = createApp();
  const server = app.listen(env.PORT, () => {
    console.log(
      `[notely-dev] API ready on http://localhost:${env.PORT} (in-memory MongoDB)`
    );
  });

  const shutdown = async () => {
    server.close();
    await disconnectDatabase();
    await mongo.stop();
    process.exit(0);
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

void startDevMemory().catch((err) => {
  console.error("[notely-dev] failed to start:", err);
  process.exit(1);
});
