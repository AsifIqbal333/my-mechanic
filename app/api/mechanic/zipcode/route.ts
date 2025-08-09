import { mechanicsIds } from "./../../../../data";
import { NextResponse } from "next/server";
import { NextRequest } from "next/server";
import chalk from "chalk";
import prisma from "@/lib/prisma";
import { Make, MechanicMake, MechanicServiceArea } from "@/prisma/client";

export async function GET(request: NextRequest) {
  const zipcode = request.nextUrl.searchParams.get("zipcode");

  try {
    if (zipcode) {
      // fetch all mechanics who offer services in that area
      const mechanics = await prisma.mechanicServiceArea.findMany({
        where: {
          serviceArea: {
            zipCode: zipcode,
          },
        },
      });
      // const mechanicsIds = [ 'cm0ul7ruz0001kd5tkjzaexhx', 'cm1evjnn7000a7p7d9nh0il1m' ]
      // arrange mechanics ids
      const mechanicsIds = mechanics.map(
        (item: MechanicServiceArea) => item.userId
      );

      // fetch all makes that mechanics offer
      const mechanicMakes = await prisma.mechanicMake.findMany({
        where: {
          userId: { in: mechanicsIds },
          active: true,
          make: {
            active: true,
          },
        },
        include: {
          make: true,
        },
      });

      const makes: Make[] = [];

      //  arrange all mechanic makes into makes array distinct
      for (const mechanicMake of mechanicMakes) {
        if (!makes.some((make: Make) => make.id === mechanicMake.makeId)) {
          makes.push(mechanicMake.make);
        }
      }

      return NextResponse.json({
        success: true,
        data: {
          mechanicsIds,
          makes: makes.sort((a: Make, b: Make) => a.name.localeCompare(b.name)),
        },
      });
    } else {
      return NextResponse.json({ success: true, data: [] });
    }
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message });
  }
}
