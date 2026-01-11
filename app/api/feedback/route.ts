import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";

type FeedbackRecord = {
  id: string;
  message: string;
  createdAt: string;
  userAgent?: string | null;
};

const DATA_DIR = path.join(process.cwd(), "data");
const FILE_PATH = path.join(DATA_DIR, "feedback.json");

// Simple protection for reading feedback:
// set ADMIN_TOKEN in .env.local (example below)
const ADMIN_TOKEN = process.env.ADMIN_TOKEN;

async function ensureDataFile() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(FILE_PATH);
  } catch {
    await fs.writeFile(FILE_PATH, JSON.stringify([], null, 2), "utf-8");
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);

    const message = typeof body?.message === "string" ? body.message.trim() : "";
    if (!message) {
      return NextResponse.json(
        { message: "Feedback message is required." },
        { status: 400 }
      );
    }

    await ensureDataFile();

    const existingRaw = await fs.readFile(FILE_PATH, "utf-8");
    const existing: FeedbackRecord[] = JSON.parse(existingRaw || "[]");

    const record: FeedbackRecord = {
      id: crypto.randomUUID(),
      message,
      createdAt: new Date().toISOString(),
      userAgent: req.headers.get("user-agent"),
    };

    existing.unshift(record);
    await fs.writeFile(FILE_PATH, JSON.stringify(existing, null, 2), "utf-8");

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Feedback POST error:", err);
    return NextResponse.json({ message: "Server error" }, { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    // Require token to read feedback
    // Call like: /api/feedback?token=YOUR_TOKEN
    const url = new URL(req.url);
    const token = url.searchParams.get("token");

    if (!ADMIN_TOKEN || token !== ADMIN_TOKEN) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    await ensureDataFile();
    const raw = await fs.readFile(FILE_PATH, "utf-8");
    const data: FeedbackRecord[] = JSON.parse(raw || "[]");

    return NextResponse.json({ ok: true, count: data.length, data });
  } catch (err) {
    console.error("Feedback GET error:", err);
    return NextResponse.json({ message: "Server error" }, { status: 500 });
  }
}
