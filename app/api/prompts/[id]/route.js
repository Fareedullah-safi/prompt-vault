import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import mongoose from "mongoose";
import connectMongo from "@/lib/mongodb";
import Prompt from "@/models/Prompt";

export const runtime = "nodejs";

export async function GET(_request, { params }) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ message: "Please sign in." }, { status: 401 });
    const { id } = await params;
    if (!mongoose.isValidObjectId(id)) return NextResponse.json({ message: "Prompt not found." }, { status: 404 });
    await connectMongo();
    const prompt = await Prompt.findOne({ _id: id, userId: user.id }).lean();
    if (!prompt) return NextResponse.json({ message: "Prompt not found." }, { status: 404 });
    const unlocked = !prompt.isLocked;
    return NextResponse.json({ prompt: { id: prompt._id.toString(), title: prompt.title, description: prompt.description, content: unlocked ? prompt.content : null, category: prompt.category, isLocked: prompt.isLocked, createdAt: prompt.createdAt, updatedAt: prompt.updatedAt } });
  } catch (error) {
    console.error("Get prompt failed:", error);
    return NextResponse.json({ message: "Could not load prompt." }, { status: 500 });
  }
}

export async function PATCH(request, { params }) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ message: "Please sign in." }, { status: 401 });
    const { id } = await params;
    if (!mongoose.isValidObjectId(id)) return NextResponse.json({ message: "Prompt not found." }, { status: 404 });
    const body = await request.json();
    const title = String(body.title ?? "").trim();
    const content = String(body.content ?? "").trim();
    if (title.length < 2 || title.length > 100 || !content) return NextResponse.json({ message: "A valid title and prompt content are required." }, { status: 400 });
    await connectMongo();
    const prompt = await Prompt.findOneAndUpdate(
      { _id: id, userId: user.id },
      { title, content: content.slice(0, 30000), description: String(body.description ?? "").trim().slice(0, 300), category: String(body.category ?? "General").trim().slice(0, 40) || "General" },
      { new: true, runValidators: true },
    ).select("title").lean();
    if (!prompt) return NextResponse.json({ message: "Prompt not found." }, { status: 404 });
    return NextResponse.json({ prompt: { id: prompt._id.toString(), title: prompt.title } });
  } catch (error) {
    console.error("Update prompt failed:", error);
    return NextResponse.json({ message: "Could not update prompt." }, { status: 500 });
  }
}

export async function DELETE(_request, { params }) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ message: "Please sign in." }, { status: 401 });
    const { id } = await params;
    if (!mongoose.isValidObjectId(id)) return NextResponse.json({ message: "Prompt not found." }, { status: 404 });
    await connectMongo();
    const result = await Prompt.deleteOne({ _id: id, userId: user.id });
    if (!result.deletedCount) return NextResponse.json({ message: "Prompt not found." }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Delete prompt failed:", error);
    return NextResponse.json({ message: "Could not delete prompt." }, { status: 500 });
  }
}
