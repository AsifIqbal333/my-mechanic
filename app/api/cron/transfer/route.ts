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
      // Get all pending transactions for today
      const pendingTransactions = await db.transaction.findMany({
        where: {
          creditedAt: null,
          availableAt: {
            gte: startOfDay(new Date()),
            lte: endOfDay(new Date()),
          },
        },
      });

      console.log(
        chalk.green(
          `Found ${pendingTransactions.length} transactions to process`
        )
      );

      // Process each transaction
      for (const transaction of pendingTransactions) {
        // fetch user wallet instance
        const userWallet = (await db.wallet.findUnique({
          where: {
            userId: transaction.userId,
          },
        })) as Wallet;

        // Update user's wallet balance
        await db.wallet.update({
          where: {
            userId: transaction.userId,
          },
          data: {
            balance: (
              Number(transaction.amount) + Number(userWallet.balance)
            ).toFixed(2),
          },
        });

        // Mark transaction as credited
        await db.transaction.update({
          where: {
            id: transaction.id,
          },
          data: {
            creditedAt: new Date(),
          },
        });

        revalidateTag(`${userWallet.userId}-transactions`);
        revalidateTag(`${userWallet.userId}-wallet`);
        revalidateTag(`${userWallet.userId}-referrals`);
      }

      return pendingTransactions.length;
    });

    return NextResponse.json({
      success: true,
      message: `Successfully processed ${result} transactions`,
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
