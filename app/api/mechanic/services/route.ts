import { NextResponse } from "next/server";
import { NextRequest } from "next/server";
import chalk from "chalk";
import prisma from "@/lib/prisma";
import { ServiceWithQuestion } from "@/types";
import { arrangeServices } from "@/lib/utils";

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("query")!;
  const data: {
    transposrtId: string;
    mechanicsIds: string[];
    type: string;
  } = JSON.parse(query);

  try {
    // filter out mechanics who has currently make enabled requested for
    const mechanicsIds: string[] = [];
    const transport = await prisma.vehicle.findUnique({
      where: {
        id: data.transposrtId,
      },
      select: {
        make: true,
        category: true,
      },
    });

    //  loop through mechanics ids to check wheather that partucular make is enabled by mechanic or not
    const mechanicMakes = await prisma.mechanicMake.findMany({
      where: {
        userId: {
          in: data.mechanicsIds,
        },
        make: {
          name: transport?.make!,
        },
        categories: {
          some: {
            category: transport?.category!,
          },
        },
        active: true,
        status: true,
      },
      select: {
        userId: true,
      },
    });

    mechanicMakes.forEach((item) => mechanicsIds.push(item.userId));

    if (data.transposrtId && mechanicsIds.length > 0) {
      const mechanicServices = await prisma.mechanicService.findMany({
        where: {
          userId: {
            in: mechanicsIds,
          },
          service: {
            active: true,
            type: data.type,
          },
        },
        include: {
          service: {
            include: {
              questions: {
                include: {
                  options: true,
                },
                orderBy: {
                  order: "asc",
                },
              },
            },
          },
        },
      });

      const services: ServiceWithQuestion = [];
      // filter out mechanicServices so that no service is repeated
      for (const mechanicService of mechanicServices) {
        if (
          !services.some(
            (service: ServiceWithQuestion) =>
              service.id === mechanicService.serviceId
          )
        ) {
          services.push(mechanicService.service);
        }
      }

      return NextResponse.json({
        success: true,
        data: {
          services: arrangeServices(services),
          // services: services,
          mechanicsIds,
        },
        message: services.length === 0 && "No mechanic offer services",
      });
    } else {
      return NextResponse.json({
        success: true,
        data: [],
        message: "No service found",
      });
    }
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message });
  }
}
