import { handle } from "@/lib/prompt-api";
export const runtime = "nodejs";
export const POST = (req, ctx) => handle(req, ctx, "unlock");
