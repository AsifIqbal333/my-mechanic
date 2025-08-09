import { NextResponse } from "next/server";
import { NextRequest } from "next/server";
import chalk from "chalk";
import prisma from "@/lib/prisma";
import { getVehicleId } from "@/lib/fetchers";

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("query")!;
  const data = JSON.parse(query);

  try {
    if (
      data.make &&
      data.year &&
      data.model &&
      data.transmission &&
      data.cylinders &&
      data.drive
    ) {
      const vehicle = await getVehicleId({
        make: data.make,
        year: data.year,
        model: data.model,
        transmission: data.transmission,
        cylinders: data.cylinders,
        drive: data.drive,
      });

      return NextResponse.json({ success: true, data: vehicle });
    } else {
      return NextResponse.json({ success: true, data: null });
    }
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message });
  }
}
