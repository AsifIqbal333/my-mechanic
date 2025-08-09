import { NextResponse } from "next/server";
import { NextRequest } from "next/server";
// import chalk from "chalk";
import { fetchTransports } from "@/lib/fetchers";

export async function GET(request: NextRequest) {
  const make = request.nextUrl.searchParams.get("make");
  const searchMake = make === "Mercedes" ? "Mercedes-Benz" : (make as string);

  try {
    const transports = await fetchTransports(searchMake);

    return NextResponse.json({ success: true, data: transports });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message });
  }
}
