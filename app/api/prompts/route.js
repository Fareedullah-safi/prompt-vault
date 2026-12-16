import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getCurrentUser } from "@/lib/auth";
import connectMongo from "@/lib/mongodb";
import Prompt from "@/models/Prompt";

export const runtime = "nodejs";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ message: "Please sign in." }, { status: 401 });
    await connectMongo();
    const documents = await Prompt.find({ userId: user.id })
      .select("title description category isLocked createdAt updatedAt")
      .sort({ updatedAt: -1 })
      .lean();
    const prompts = documents.map(({ _id, ...prompt }) => ({ id: _id.toString(), ...prompt }));
    return NextResponse.json({ prompts });
  } catch (error) {
    console.error("List prompts failed:", error);
    return NextResponse.json({ message: "Could not load prompts." }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ message: "Please sign in." }, { status: 401 });
    const body = await request.json();
    const title = String(body.title ?? "").trim();
    const content = String(body.content ?? "").trim();
    const description = String(body.description ?? "").trim();
    const category = String(body.category ?? "General").trim().slice(0, 40) || "General";
    const lockCode = String(body.lockCode ?? "");
    if (title.length < 2 || title.length > 100) return NextResponse.json({ message: "Title must be 2–100 characters." }, { status: 400 });
    if (!content || content.length > 30000) return NextResponse.json({ message: "Prompt content is required and must be under 30,000 characters." }, { status: 400 });
    if (lockCode && !/^\d{4}$/.test(lockCode)) return NextResponse.json({ message: "The lock code must be exactly 4 digits." }, { status: 400 });
    const lockCodeHash = lockCode ? await bcrypt.hash(lockCode, 10) : null;
    await connectMongo();
    const prompt = await Prompt.create({ title, content, description: description.slice(0, 300), category, isLocked: Boolean(lockCode), lockCodeHash, userId: user.id });
    return NextResponse.json({ prompt: { id: prompt._id.toString(), title: prompt.title } }, { status: 201 });
  } catch (error) {
    console.error("Create prompt failed:", error);
    return NextResponse.json({ message: "Could not save prompt." }, { status: 500 });
  }
}
