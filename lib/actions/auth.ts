"use server";

import prisma from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { hash } from "bcrypt";
import { AuthData } from "@/types";
import { revalidateTag } from "next/cache";
import { generateReferralCode } from "../utils";
import { User } from "@/prisma/client";
import { insertAppsToShare } from "./mechanic";

export const register = async (data: AuthData) => {
  const hashedPassword = await hash(data.password as string, 10);

  let referralCode: string = "";
  let isUnique = false;
  let referral: User | null = null;

  do {
    referralCode = generateReferralCode(10);

    // Check if the generated code exists in the database
    const existingUser = await prisma.user.findUnique({
      where: { referralCode: referralCode },
    });

    if (!existingUser) {
      isUnique = true; // If no user with this code exists, we have a unique code
    }
  } while (!isUnique);

  // check if data has referral code then find user and assign referral id accordingly
  if (data.referral) {
    referral = await prisma.user.findUnique({
      where: {
        referralCode: data.referral,
      },
    });
  }

  try {
    const result = await prisma.$transaction(async (db) => {
      const user = await db.user.create({
        data: {
          role: data.role as string,
          name: data.name as string,
          username: data.username as string,
          email: data.email as string,
          phone: data.phone,
          password: hashedPassword,
          referralCode: data.role === "user" ? referralCode : null,
          referBy: referral ? referral.id : null,
        },
      });

      // if role is for user then create wallet for it
      if (data.role === "user") {
        await db.wallet.create({
          data: {
            userId: user.id,
            balance: "0",
          },
        });
      } else if (data.role === "mechanic") {
        // create mechanic instance
        await db.mechanic.create({
          data: {
            userId: user.id,
            isOnsiteServices: false,
            isHaveEstimator: false,
            isMobileMechanic: true,
          },
        });

        // create wallet for mechanic
        await db.wallet.create({
          data: {
            userId: user.id,
            balance: "100",
          },
        });

        // create signup bonus transactions
        await db.transaction.create({
          data: {
            userId: user.id,
            amount: "100",
            type: "signup-bonus-1month",
            availableAt: new Date(),
            creditedAt: new Date(),
          },
        });

        // create apps to share list for mechanic
        await insertAppsToShare(user.id);
      } else if (data.role === "garage") {
        // create wallet
        await db.wallet.create({
          data: {
            userId: user.id,
            balance: "0",
          },
        });

        // create garage
        await db.garage.create({
          data: {
            userId: user.id,
          },
        });

        // create apps to share list for garage
        // await insertAppsToShare(user.id);
      }

      return {
        success: true,
        userId: user.id,
      };
    });

    if (result.success) {
      revalidateTag(`users`);

      if (referral) {
        revalidateTag(`${referral.id}-referrals`);
      }

      revalidateTag(`${result.userId}-wallet`);

      if (data.role === "mechanic") {
        revalidateTag(`${result.userId}-transactions`);
      }

      if (data.role === "garage") {
        revalidateTag(`${result.userId}-garage`);
      }
    }

    return {
      success: true,
      message: "Register Successfully. Kindly login to your account!",
      userId: result.userId,
    };
  } catch (error: any) {
    return {
      success: false,
      message:
        error.code === "P2002"
          ? "email or username is already taken"
          : error.message,
    };
  }
};

export const resetPassword = async (
  token: string,
  email: string,
  password: string
) => {
  try {
    let errorMessage = "";
    let link = "";
    const verificationToken = await prisma.verificationToken.findFirst({
      where: {
        identifier: email,
        token,
      },
    });

    if (verificationToken) {
      // check whether token is valid or expired
      if (new Date(verificationToken.expires) > new Date()) {
        // token is valid and updating user password
        const hashedPassword = await hash(password, 10);
        const response = await prisma.user.update({
          where: {
            email,
          },
          data: {
            password: hashedPassword,
          },
        });

        if (response) {
          // deleting user all verification tokens from db
          await prisma.verificationToken.deleteMany({
            where: {
              identifier: email,
            },
          });

          return {
            success: true,
            message:
              "Password has been reset successfully. Please login to your account.",
          };
        } else {
          errorMessage = "Something went wrong.";
        }
      } else {
        // token is expired
        errorMessage =
          "Your password reset token has been expired. Please create new password reset request.";
        link = "/password/forget";
      }
    } else {
      errorMessage = "No password reset request found with that email address.";
    }

    return {
      success: false,
      message: errorMessage,
      link: link,
    };
  } catch (error: any) {
    return {
      success: false,
      message:
        error.code === "P2002" ? "Email is already taken" : error.message,
    };
  }
};

export const updateUser = async (data: object, userId?: string) => {
  if (!userId) {
    const session = await getSession();
    if (!session?.user.id) {
      return {
        success: false,
        message: "Not authenticated",
      };
    }
    userId = session.user.id;
  }

  try {
    const response = await prisma.user.update({
      where: {
        id: userId,
      },
      data,
    });

    revalidateTag(`${userId}-user`);

    return {
      success: true,
      message: "User details updated successfully!",
    };
  } catch (error: any) {
    return {
      success: false,
      message:
        error.code === "P2002" ? "Email is already taken" : error.message,
    };
  }
};

export const updateUserPassword = async (password: string, id?: string) => {
  const session = await getSession();
  if (!session?.user.id) {
    return {
      success: false,
      message: "Not authenticated",
    };
  }
  const hashedPassword = await hash(password, 10);

  try {
    const response = await prisma.user.update({
      where: {
        id: session?.user.id,
      },
      data: {
        password: hashedPassword,
      },
    });

    return {
      success: true,
      message: "User details updated successfully!",
    };
  } catch (error: any) {
    if (error.code === "P2002") {
      return {
        success: false,
        message: `Something went wrong`,
      };
    } else {
      return {
        success: false,
        message: error.message,
      };
    }
  }
};

export const updateHourlyRate = async (rate: number, userId?: string) => {
  if (!userId) {
    const session = await getSession();
    if (!session?.user.id) {
      return {
        success: false,
        message: "Not authenticated",
      };
    }
    userId = session.user.id;
  }

  try {
    await prisma.mechanic.update({
      where: {
        userId,
      },
      data: {
        hourlyRate: rate,
      },
    });

    revalidateTag(`${userId}-mechanic`);

    return {
      success: true,
      message: "Your hourly rate has been updated successfully!",
    };
  } catch (error: any) {
    return {
      success: false,
      message: error.message,
    };
  }
};

export const deleteUser = async (id: string) => {
  const session = await getSession();
  if (!session?.user.id) {
    return {
      error: "Not authenticated",
    };
  }

  try {
    const response = await prisma.user.update({
      where: {
        id: session.user.id,
      },
      data: {
        name: "name",
      },
    });

    //   revalidateTag(`${session.user.id}-states`);

    return {
      success: true,
      message: response,
    };
  } catch (error: any) {
    if (error.code === "P2002") {
      return {
        success: false,
        message: `Error while deleting user account`,
      };
    } else {
      return {
        success: false,
        message: error.message,
      };
    }
  }
};
