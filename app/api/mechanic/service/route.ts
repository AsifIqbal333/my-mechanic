import { NextResponse } from "next/server";
import { NextRequest } from "next/server";
// import chalk from "chalk";
import { fetchMechanicServices } from "@/lib/fetchers";

export async function GET(request: NextRequest) {
  const mechanicId = request.nextUrl.searchParams.get("mechanicId");
  const transportId = request.nextUrl.searchParams.get("transportId");
  try {
    if (mechanicId && transportId) {
      const services = await fetchMechanicServices(mechanicId);

      return NextResponse.json({ success: true, data: services });
    } else {
      return NextResponse.json({ success: true, data: [] });
    }
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message });
  }
}
