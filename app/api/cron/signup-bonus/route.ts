import chalk from "chalk";
import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { validateSignature } from "@/lib/utils";
import { startOfDay, endOfDay } from "date-fns";
import prisma from "@/lib/prisma";
import { Wallet } from "@/prisma/client";
import { revalidateTag } from "next/cache";

export async function POST(request: Request) {
  try {
    // const headersList = headers();
    // const timestamp = headersList.get("x-cron-timestamp");
    // const signature = headersList.get("x-cron-signature");

    // // Validate required headers
    // if (!timestamp || !signature) {
    //   return NextResponse.json(
    //     { success: false, error: "Missing required headers" },
    //     { status: 401 }
    //   );
    // }

    // // Validate signature
    // const CRON_SECRET = process.env.CRON_SECRET;
    // if (!CRON_SECRET) {
    //   throw new Error("CRON_SECRET not configured");
    // }

    // if (!validateSignature(timestamp, signature, CRON_SECRET)) {
    //   return NextResponse.json(
    //     { success: false, error: "Invalid signature" },
    //     { status: 401 }
    //   );
    // }

    // // Prevent replay attacks by checking timestamp
    // const requestTime = new Date(timestamp).getTime();
    // const currentTime = Date.now();
    // if (Math.abs(currentTime - requestTime) > 5 * 60 * 1000) {
    //   // 5 minutes
    //   return NextResponse.json(
    //     { success: false, error: "Request expired" },
    //     { status: 401 }
    //   );
    // }

    // Start a transaction to ensure data consistency
    const result = await prisma.$transaction(async (db) => {
      console.log(chalk.green("Running recurring signup bonus job..."));

      const today = new Date();
      const todayString = today.toISOString().split("T")[0];

      // Get users who registered at least one month ago and at most two months ago.
      const users = await db.user.findMany({
        where: {
          role: "mechanic",
        },
      });

      let usersCount = 0;

      for (const user of users) {
        const registrationDate = new Date(user.createdAt);

        // Calculate one month and two month anniversaries
        const oneMonthAnniversary = new Date(registrationDate);
        oneMonthAnniversary.setMonth(oneMonthAnniversary.getMonth() + 1);
        const twoMonthAnniversary = new Date(registrationDate);
        twoMonthAnniversary.setMonth(twoMonthAnniversary.getMonth() + 2);

        // Convert anniversary dates to 'YYYY-MM-DD'
        const oneMonthString = oneMonthAnniversary.toISOString().split("T")[0];
        const twoMonthString = twoMonthAnniversary.toISOString().split("T")[0];

        // Check for 1-month bonus eligibility
        if (todayString === oneMonthString) {
          const bonusAlreadyCredited = await prisma.transaction.findFirst({
            where: {
              userId: user.id,
              type: "signup-bonus-2month",
            },
          });

          if (!bonusAlreadyCredited) {
            // Create a transaction for 1-month bonus
            await prisma.transaction.create({
              data: {
                userId: user.id,
                amount: "100",
                type: "signup-bonus-2month",
                availableAt: new Date(),
                creditedAt: new Date(),
              },
            });

            // Update wallet balance
            const wallet = (await prisma.wallet.findUnique({
              where: { userId: user.id },
            })) as Wallet;
            const currentBalance = parseFloat(wallet.balance);
            const newBalance = (currentBalance + 100).toString();

            await prisma.wallet.update({
              where: { userId: user.id },
              data: { balance: newBalance },
            });

            console.log(
              chalk.yellow(`Credited 2-month bonus for user ${user.id}`)
            );

            usersCount++;
          }
        }

        // Check for 2-month bonus eligibility
        if (todayString === twoMonthString) {
          const bonusAlreadyCredited = await prisma.transaction.findFirst({
            where: {
              userId: user.id,
              type: "signup-bonus-3month",
            },
          });

          if (!bonusAlreadyCredited) {
            // Create a transaction for 2-month bonus
            await prisma.transaction.create({
              data: {
                userId: user.id,
                amount: "100",
                type: "signup-bonus-3month",
                availableAt: new Date(),
                creditedAt: new Date(),
              },
            });

            // Update wallet balance
            const wallet = (await prisma.wallet.findUnique({
              where: { userId: user.id },
            })) as Wallet;
            const currentBalance = parseFloat(wallet.balance);
            const newBalance = (currentBalance + 100).toString();

            await prisma.wallet.update({
              where: { userId: user.id },
              data: { balance: newBalance },
            });

            console.log(
              chalk.cyan(`Credited 3-month bonus for user ${user.id}`)
            );

            usersCount++;
          }
        }
      }

      return usersCount;
    });

    return NextResponse.json({
      success: true,
      message: `Successfully processed ${result} mechanic transactions`,
    });
  } catch (error) {
    console.error("Cron job failed:", error);
    return NextResponse.json(
      { success: false, error: "Cron job failed" },
      { status: 500 }
    );
  }
}

// Prevent serverless function timeout
export const maxDuration = 300; // 5 minutes
