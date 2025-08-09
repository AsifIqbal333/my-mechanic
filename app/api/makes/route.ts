import { NextResponse } from "next/server";
// import chalk from "chalk";
import { fetchMakes } from "@/lib/fetchers";

export async function GET() {
  try {
    const makes = await fetchMakes(true);

    return NextResponse.json({ success: true, data: makes });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message });
  }
}
