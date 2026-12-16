import { handle } from "@/lib/prompt-api";
export const runtime = "nodejs";
export const GET = (req, ctx) => handle(req, ctx, "get");
export const PATCH = (req, ctx) => handle(req, ctx, "update");
export const DELETE = (req, ctx) => handle(req, ctx, "delete");
