import { NextResponse } from "next/server";
import { readStore } from "@/lib/db/file-store";

export async function GET() {
  const store = await readStore();

  return NextResponse.json({
    workTimelines: store.workTimelines,
    reserved: "This route is the Mini placeholder for future timeline visualization."
  });
}
