import { NextResponse } from "next/server";
// import chalk from "chalk";
import { getUserVehciles } from "@/lib/fetchers";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();

  try {
    if (session) {
      const transports = await getUserVehciles(session.user.id);
      return NextResponse.json({ success: true, data: transports });
    }
    return NextResponse.json({ success: true, data: [] });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message });
  }
}
