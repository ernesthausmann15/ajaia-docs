/**
 * Seed data for the demo. Safe to run on every deploy (see ADR-006):
 * - users are upserted by email (password hash refreshed from DEMO_PASSWORD)
 * - documents use fixed ids and are never overwritten, so reviewers' edits stay put
 * - shares are upserted on (documentId, userId)
 * See docs/vault/04 Engineering/Seed Users.md
 */
import { PrismaClient, type Prisma } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const IDS = {
  welcome: "00000000-0000-4000-8000-000000000001",
  aliceNotes: "00000000-0000-4000-8000-000000000002",
  bobMeeting: "00000000-0000-4000-8000-000000000003",
};

type Node = Prisma.InputJsonObject;
type Mark = "bold" | "italic" | "underline";

const text = (value: string, ...marks: Mark[]): Node =>
  marks.length
    ? { type: "text", text: value, marks: marks.map((type) => ({ type })) }
    : { type: "text", text: value };
const p = (...content: Node[]): Node => ({ type: "paragraph", content });
const h = (level: 1 | 2 | 3, value: string): Node => ({
  type: "heading",
  attrs: { level },
  content: [text(value)],
});
const list = (type: "bulletList" | "orderedList", items: Node[][]): Node => ({
  type,
  ...(type === "orderedList" ? { attrs: { start: 1 } } : {}),
  content: items.map((content) => ({ type: "listItem", content: [p(...content)] })),
});
const doc = (...content: Node[]): Prisma.InputJsonObject => ({ type: "doc", content });

const welcomeContent = doc(
  h(1, "Welcome to Ajaia Docs"),
  p(
    text("This document shows every format the editor supports. It is owned by "),
    text("Alice", "bold"),
    text(" and shared with "),
    text("Bob", "bold"),
    text("."),
  ),
  h(2, "Text styles"),
  p(
    text("You can write in "),
    text("bold", "bold"),
    text(", "),
    text("italic", "italic"),
    text(", "),
    text("underline", "underline"),
    text(", or "),
    text("all three at once", "bold", "italic", "underline"),
    text("."),
  ),
  h(2, "Lists"),
  h(3, "Bulleted"),
  list("bulletList", [
    [text("Create and rename documents")],
    [text("Upload .txt, .md or .docx files")],
    [text("Share with a teammate by email")],
  ]),
  h(3, "Numbered"),
  list("orderedList", [
    [text("Log in as Alice")],
    [text("Share this document with Bob")],
    [text("Log in as Bob and edit it")],
  ]),
  p(
    text("Tip: Markdown shortcuts work too. Type "),
    text("# ", "bold"),
    text(" for a heading or "),
    text("- ", "bold"),
    text(" for a bullet."),
  ),
);

const aliceNotesContent = doc(
  h(1, "Private notes"),
  p(text("Only Alice can see this document. It is "), text("not shared", "italic"), text(" with anyone.")),
  list("bulletList", [[text("Draft Q1 goals")], [text("Review the hiring plan")]]),
);

const bobMeetingContent = doc(
  h(1, "Meeting notes"),
  p(text("Bob owns this document and shared it with Alice.")),
  h(2, "Action items"),
  list("orderedList", [
    [text("Alice: review the welcome doc", "bold")],
    [text("Bob: prepare the demo")],
  ]),
);

async function main() {
  const password = process.env.DEMO_PASSWORD;
  if (!password) throw new Error("DEMO_PASSWORD must be set");
  const passwordHash = await bcrypt.hash(password, 10);

  const users = [
    { email: "alice@ajaia.test", name: "Alice Owner" },
    { email: "bob@ajaia.test", name: "Bob Collaborator" },
    { email: "carol@ajaia.test", name: "Carol Outsider" },
  ];
  const [alice, bob] = await Promise.all(
    users.map((u) =>
      prisma.user.upsert({
        where: { email: u.email },
        update: { name: u.name, passwordHash },
        create: { ...u, passwordHash },
      }),
    ),
  );

  const docs = [
    { id: IDS.welcome, title: "Welcome to Ajaia Docs", content: welcomeContent, ownerId: alice.id },
    { id: IDS.aliceNotes, title: "Alice's Private Notes", content: aliceNotesContent, ownerId: alice.id },
    { id: IDS.bobMeeting, title: "Bob's Meeting Notes", content: bobMeetingContent, ownerId: bob.id },
  ];
  for (const d of docs) {
    // update: {} -> never overwrite a document that already exists
    await prisma.document.upsert({ where: { id: d.id }, update: {}, create: d });
  }

  const shares = [
    { documentId: IDS.welcome, userId: bob.id },
    { documentId: IDS.bobMeeting, userId: alice.id },
  ];
  for (const s of shares) {
    await prisma.documentShare.upsert({
      where: { documentId_userId: s },
      update: {},
      create: s,
    });
  }

  console.log(`Seeded ${users.length} users, ${docs.length} documents, ${shares.length} shares`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
