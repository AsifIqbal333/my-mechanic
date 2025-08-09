import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import chalk from "chalk";
import { insertAppsToShare } from "@/lib/actions/mechanic";
import { getMechanicAppsToShare } from "@/lib/fetchers";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const mechanicId = searchParams.get("mechanicId")!;

  const appsToShare = await getMechanicAppsToShare(mechanicId);

  return NextResponse.json(appsToShare);
}
export async function POST() {
  try {
    const mechanics = await prisma.user.findMany({
      where: {
        role: "mechanic",
        apps: {
          none: {},
        },
      },
      select: {
        id: true,
        role: true,
      },
    });

    console.log(chalk.green(`Found ${mechanics.length} mechanics.`));

    for (const mechanic of mechanics) {
      await insertAppsToShare(mechanic.id);
    }

    return NextResponse.json({
      success: true,
      message: `Successfully processed ${mechanics.length} mechanics apps`,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
