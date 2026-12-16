import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { getCurrentUser } from "@/lib/auth";
import connectMongo from "@/lib/mongodb";
import Prompt from "@/models/Prompt";

export const runtime = "nodejs";

export async function POST(request, { params }) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ message: "Please sign in." }, { status: 401 });
    const { id } = await params;
    const { code } = await request.json();
    if (!mongoose.isValidObjectId(id)) return NextResponse.json({ message: "Prompt not found." }, { status: 404 });
    await connectMongo();
    const prompt = await Prompt.findOne({ _id: id, userId: user.id }).select("+lockCodeHash").lean();
    if (!prompt) return NextResponse.json({ message: "Prompt not found." }, { status: 404 });
    if (!/^\d{4}$/.test(String(code ?? "")) || !prompt.lockCodeHash || !(await bcrypt.compare(String(code), prompt.lockCodeHash))) {
      return NextResponse.json({ message: "That code is not correct." }, { status: 403 });
    }
    return NextResponse.json({ content: prompt.content });
  } catch (error) {
    console.error("Unlock prompt failed:", error);
    return NextResponse.json({ message: "Could not unlock prompt." }, { status: 500 });
  }
}
