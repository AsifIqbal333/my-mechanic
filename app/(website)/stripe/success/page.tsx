import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { retreiveSession } from "@/lib/actions/stripe";
import { sendEstimateStatusChangeEmail } from "@/lib/actions/emails";
import { EstimateWithRequest } from "@/types";
import { User, Wallet } from "@/prisma/client";
import { revalidateTag } from "next/cache";
import { handleRefferalTransfer } from "@/lib/actions/service";
import { referralPercentage } from "@/lib/utils";

const StripeCheckoutSuccess = async ({
  searchParams,
}: {
  searchParams: any;
}) => {
  const sessionId = searchParams.session_id as string;
  // if no session id present redirect user to required page
  if (!sessionId) {
    redirect("/");
  }

  const session = await getSession();
  if (!session?.user) {
    redirect("/");
  }

  // check weather any record found from database for particular session_id
  const paymentIntent = await prisma.paymentIntent.findUnique({
    where: {
      intentId: sessionId,
    },
  });

  if (!paymentIntent) {
    // no payment intent found, invalid session if from user, redirect user to any page with error message
    redirect("/");
  }

  // calculating total paid amount from checkout after discounts and taxes are applied.
  const checkout = await retreiveSession(sessionId);

  // if checkout session is completed,
  if (checkout.status === "complete") {
    const checkoutAmount = checkout.amount_total ? checkout.amount_total : 0;
    const totalAmountPaid = checkoutAmount / 100;
    // update payment intent in database to paid
    await prisma.paymentIntent.update({
      where: {
        intentId: sessionId,
      },
      data: {
        amountPaid: totalAmountPaid.toFixed(2),
        paidAt: new Date(),
      },
    });

    // if payload_id is set, check particular record found or not, checkout session is for estimate
    if (searchParams.payload_id) {
      const estimate = (await prisma.estimate.findUnique({
        where: {
          id: searchParams.payload_id,
        },
        include: {
          mechanic: true,
          estimateRequest: {
            include: {
              query: true,
            },
          },
        },
      })) as EstimateWithRequest;

      // if estimate is paid, return from this function without any further action
      if (estimate.paidAt) {
        redirect("/");
      }

      // update the estimate record
      await prisma.estimate.update({
        where: {
          id: searchParams.payload_id,
        },
        data: {
          paidAt: new Date(),
          estimateRequest: {
            update: {
              status: "paid",
            },
          },
        },
      });

      // notify mechanic about successful payment for estimate
      sendEstimateStatusChangeEmail(
        estimate.mechanic.email,
        "paid",
        `${process.env.BASE_URL!}/${estimate.mechanic.role}/estimate-requests/${
          estimate.estimateRequestId
        }`
      );

      // check weather the user of estimate is reffer by someone else
      await handleRefferalTransfer({
        userEmail: estimate.estimateRequest.query.email,
        estimateId: estimate.id,
        totalAmountPaid: totalAmountPaid,
      });
    } else {
      const user = (await prisma.user.findUnique({
        where: {
          id: paymentIntent.userId,
        },
        select: {
          id: true,
          role: true,
        },
      })) as User;
      // checkout session is for topup wallet balance
      const wallet = (await prisma.wallet.findUnique({
        where: {
          userId: paymentIntent.userId,
        },
      })) as Wallet;

      // create new transaction for this successful topup payment
      await prisma.transaction.create({
        data: {
          userId: paymentIntent.userId,
          type: "topup",
          amount: totalAmountPaid.toFixed(2),
          availableAt: new Date(),
          creditedAt: new Date(),
        },
      });

      // update wallet balance after successful topup
      await prisma.wallet.update({
        where: {
          userId: paymentIntent.userId,
        },
        data: {
          balance: (Number(wallet.balance) + totalAmountPaid).toFixed(2),
        },
      });

      revalidateTag(`${paymentIntent.userId}-wallet`);
      revalidateTag(`${paymentIntent.userId}-transactions`);

      if (user.role === "user") {
        redirect(`/${user.role}/referrals`);
      } else {
        redirect(`/${user.role}/my-account`);
      }
    }
  }

  redirect("/");

  return;
};

export default StripeCheckoutSuccess;
