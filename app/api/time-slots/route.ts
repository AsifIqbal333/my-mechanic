import { NextResponse } from "next/server";
import prisma from "@/lib/prisma"; // Make sure you have your Prisma client here

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const weekStart = searchParams.get("weekStart");
  const weekEnd = searchParams.get("weekEnd");
  const mechanicId = searchParams.get("mechanicId");

  if (!weekStart || !weekEnd || !mechanicId) {
    return NextResponse.json(
      { error: "Missing query parameters" },
      { status: 400 }
    );
  }

  try {
    const timeSlots = await prisma.timeSlot.findMany({
      where: {
        mechanicId,
        status: {
          not: "rejected",
        },
        startTime: {
          gte: new Date(weekStart),
          lt: new Date(weekEnd),
        },
      },
    });
    return NextResponse.json(timeSlots);
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
