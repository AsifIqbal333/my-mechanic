import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { retreiveSession } from "@/lib/actions/stripe";
import { sendEstimateStatusChangeEmail } from "@/lib/actions/emails";
import { EstimateWithRequest } from "@/types";
import { User, Wallet } from "@/prisma/client";
import ToastMessage from "@/components/website/toast-message";

const StripeCheckoutSuccess = async ({
  searchParams,
}: {
  searchParams: any;
}) => {
  const sessionId = searchParams.session_id as string;
  // if no session id present redirect user to required page
  if (!sessionId) {
    <ToastMessage type="error" message="No session id provided!" />;
    return;
  }

  const session = await getSession();
  if (!session?.user) {
    <ToastMessage type="error" message="Not authenticated!" />;
    return;
  }

  // check weather any record found from database for particular session_id
  const paymentIntent = await prisma.paymentIntent.findUnique({
    where: {
      intentId: sessionId,
    },
  });

  if (!paymentIntent) {
    // no payment intent found, invalid session if from user, redirect user to any page with error message
    <ToastMessage type="error" message="No payment intent found!" />;
    return;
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
        <ToastMessage type="error" message="Estimate is already paid!" />;
        return;
      }

      // update the estimate record
      await prisma.estimate.update({
        where: {
          id: searchParams.payload_id,
        },
        data: {
          paidAt: new Date(),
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
      const user = (await prisma.user.findUnique({
        where: {
          email: estimate.estimateRequest.query.email,
        },
      })) as User;

      // user is reffer by someone else
      if (user.referBy) {
        const refferal = await prisma.user.findUnique({
          where: {
            id: user.referBy,
          },
          include: {
            transactions: {
              where: {
                referralUserId: user.id,
              },
            },
          },
        });

        if (refferal) {
          // check how many previous amount has been credit to this person wallet due to reffering
          const totalReferralAmount = refferal.transactions.reduce(
            (acc, curr) => acc + Number(curr.amount),
            0
          );

          // verify that totalReferralAmount is less than $200,as new amount only be transferred to wallet if previous amount is less than $200
          if (totalReferralAmount < 200) {
            const availableAt = new Date();
            availableAt.setDate(availableAt.getDate() + 35); // after 35 days the amount will be transferred to wallet

            // create new transaction for this successful estimate payment
            await prisma.transaction.create({
              data: {
                userId: refferal.id,
                referralUserId: user.id,
                estimateId: estimate.id,
                type: "referral",
                amount: (0.2 * totalAmountPaid).toFixed(2),
                availableAt: availableAt,
              },
            });
          }
        }
      }

      <ToastMessage
        type="success"
        message="Estimate has been paid successfully!"
      />;
      return;
    } else {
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

      <ToastMessage
        type="success"
        message="Wallet has been topup successfully!"
      />;
      return;
    }
  }

  <ToastMessage type="error" message="Payment is not captured!" />;
  return;
};

export default StripeCheckoutSuccess;
