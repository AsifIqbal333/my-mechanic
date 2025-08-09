"use server";

import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2025-02-24.acacia", // Use the latest stable version
});

const baseUrl = process.env.BASE_URL as string;

export const createSession = async (data: {
  amount: number;
  name: string;
  description: string;
  type: "topup" | "estimate";
  payloadId?: string;
  customerEmail?: string;
}) => {
  let successUrl = `${baseUrl}/stripe/success?session_id={CHECKOUT_SESSION_ID}`;

  if (data.type === "estimate") {
    successUrl += `&payload_id=${data.payloadId}`;
  }

  const session = await stripe.checkout.sessions.create({
    customer_email: data.customerEmail,
    line_items: [
      {
        price_data: {
          unit_amount: data.amount * 100,
          currency: "usd",
          product_data: {
            name: data.name,
            description: data.description,
          },
        },
        quantity: 1,
      },
    ],
    success_url: successUrl,
    cancel_url: baseUrl + "/stripe/cancel",
    mode: "payment",
  });

  return session;
};

export const retreiveSession = async (sessionId: string) => {
  return await stripe.checkout.sessions.retrieve(sessionId);
};

export const createAccount = async (email: string) => {
  return await stripe.accounts.create({
    type: "standard",
    country: "us",
    email,
  });
};

export const retreiveAccount = async (accountId: string) => {
  return await stripe.accounts.retrieve(accountId);
};

export const createAccountLink = async (accountId: string) => {
  return await stripe.accountLinks.create({
    account: accountId,
    refresh_url: baseUrl + "/stripe/reauth", //sometime the link expire due to inactivity, provide a refresh url where new account link will be generated and user will be redirected to stripe onboarding process page
    return_url: baseUrl + "/stripe/onboarded", //the return url where user will be redirected after successfully completed onboarding process
    type: "account_onboarding",
  });
};

// export const generateLoginLink = async (accountId: string) => {
//   try {
//     // const loginLink = await stripe.accounts.createLoginLink(accountId);

//     const accountLink = await stripe.accountLinks.create({
//       account: accountId,
//       refresh_url: baseUrl + "/stripe/reauth", // URL to redirect to if the user refreshes the link
//       return_url: baseUrl + "/stripe/onboarded", // URL to redirect to after onboarding/account management
//       type: "account_onboarding", // Use 'account_update' for updating existing accounts
//     });

//     return {
//       success: true,
//       message:
//         "Successfully created a login link. You will be redirected to your stripe account.",
//       link: accountLink.url,
//     };
//   } catch (error: any) {
//     return {
//       success: false,
//       message: error.message,
//     };
//   }
// };
