import { NextResponse } from "next/server";
import { put, list, get } from "@vercel/blob";

// Shared packing-list state. One JSON blob per list: { [itemId]: { done: boolean; by?: string; at: string } }
type State = Record<string, { done: boolean; by?: string; at: string }>;
const KEY = (name: string) => `austria/packing-${name}.json`;
const ALLOWED = new Set(["richard", "tessie"]);

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function readState(name: string): Promise<State> {
  const { blobs } = await list({ prefix: KEY(name), limit: 1 });
  if (!blobs.length) return {};
  const res = await get(blobs[0].url, { access: "private" });
  if (!res || res.statusCode !== 200 || !res.stream) return {};
  const text = await new Response(res.stream).text();
  try { return JSON.parse(text) as State; } catch { return {}; }
}

export async function GET(req: Request) {
  const name = new URL(req.url).searchParams.get("list") ?? "";
  if (!ALLOWED.has(name)) return NextResponse.json({ error: "unknown list" }, { status: 400 });
  try { return NextResponse.json(await readState(name), { headers: { "Cache-Control": "no-store" } }); }
  catch (e) { return NextResponse.json({ error: String(e) }, { status: 500 }); }
}

// Writes need a shared secret so the public site cannot be edited by anyone who finds it.
// Set PACKING_SECRET on the server; travellers paste the same value into the packing page once.
// With no PACKING_SECRET set, writes are refused.
function authorised(req: Request): boolean {
  const secret = process.env.PACKING_SECRET;
  if (!secret) return false;
  const given = req.headers.get("x-packing-secret") ?? "";
  if (given.length !== secret.length) return false;
  let diff = 0;
  for (let i = 0; i < secret.length; i++) diff |= secret.charCodeAt(i) ^ given.charCodeAt(i);
  return diff === 0;
}

export async function POST(req: Request) {
  if (!process.env.PACKING_SECRET) return NextResponse.json({ error: "writes disabled: PACKING_SECRET not set" }, { status: 503 });
  if (!authorised(req)) return NextResponse.json({ error: "unauthorised" }, { status: 401 });
  const name = new URL(req.url).searchParams.get("list") ?? "";
  if (!ALLOWED.has(name)) return NextResponse.json({ error: "unknown list" }, { status: 400 });
  const body = (await req.json()) as { id: string; done: boolean; by?: string };
  if (!body?.id || typeof body.done !== "boolean") return NextResponse.json({ error: "bad body" }, { status: 400 });
  try {
    const state = await readState(name);
    state[body.id] = { done: body.done, by: body.by?.slice(0, 24), at: new Date().toISOString() };
    await put(KEY(name), JSON.stringify(state), { access: "private", contentType: "application/json", addRandomSuffix: false, allowOverwrite: true });
    return NextResponse.json(state, { headers: { "Cache-Control": "no-store" } });
  } catch (e) { return NextResponse.json({ error: String(e) }, { status: 500 }); }
}
