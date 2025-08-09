import { NextResponse } from "next/server";
import { NextRequest } from "next/server";
import chalk from "chalk";
import prisma from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const email = request.nextUrl.searchParams.get("email");
  const phone = `+${request.nextUrl.searchParams
    .get("phone")
    ?.replace(" ", "")}`;

  try {
    const vehicles = await prisma.estimate.findMany({
      where: {
        user: {
          OR: [{ email }, { phone }],
        },
      },
      include: {
        vehicle: true,
      },
    });

    const data = vehicles.map((item) => {
      if (item.vehicle) {
        return {
          id: item.id,
          make: item.vehicle.make!,
          model: item.vehicle.model!,
          year: item.vehicle.year!,
          transmission: item.vehicle.transmission!,
          cylinders: item.vehicle.cylinders!,
          drive: item.vehicle.drive!,
        };
      }
    });
    return NextResponse.json({ success: true, data: data });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message });
  }
}
