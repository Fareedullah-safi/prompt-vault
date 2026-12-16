import { handle } from "@/lib/prompt-api";
export const runtime = "nodejs";
export const GET = (req, ctx) => handle(req, ctx, "list");
export const POST = (req, ctx) => handle(req, ctx, "create");
