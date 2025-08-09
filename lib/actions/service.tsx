"use server";

import prisma from "@/lib/prisma";
import { getMechanicId } from "../fetchers";
import {
  UploadEstimateData,
  MessageData,
  EstimateRequest,
  EstimateRequestWithRelation,
  RequestEstimateQuery,
  AnswerQueryData,
  EstimateWithMechanic,
  EstimateSection,
  EstimateWithRequest,
  EstimatePartItem,
  UploadEstimateWithRelation,
} from "@/types";
import { revalidateTag } from "next/cache";
import { sendEmail } from "@/lib/nodemailer";
import { EstimateRequest as EstimateRequestEmail } from "@/emails/EstimateRequest";
import { ContactMessage, Query, User, Wallet } from "@/prisma/client";
import { EstimateRequestQuery } from "@/emails/EstimateRequestQuery";
import {
  sendEstimateRequestMessage,
  sendEstimateStatusChangeEmail,
  sendMessageNotification,
  sendProvideAdditionalInfoEmail,
} from "./emails";
import { ContactMessageReply } from "@/emails/ContactMessageReply";
import { getSession } from "@/lib/auth";
import { createSession, retreiveSession } from "./stripe";
import {
  isOwnerMechanic,
  ownerEmails,
  referralActiveDays,
  referralPercentage,
} from "../utils";
import { EstimateUploaded } from "@/emails/EstimateUploaded";

export const upsertEstimateRequest = async (data: EstimateRequest) => {
  try {
    // to capture all ids for invidual mechanics
    const estimateRequestIds: string[] = data.requestIds;

    let estimateRequestId: string =
      estimateRequestIds.length > 0 ? estimateRequestIds[0] : "";
    const isCreating = estimateRequestId === "" ? true : false;

    const estimateRequestData = {
      queryId: data.queryId,
      vehicleId: data.vehicleId,
      serviceId: data.serviceId,
      address: data.address,
      streat: data.streat,
      unit: data.unit,
      city: data.city,
      state: data.state,
      country: data.country,
      phone: data.phone,
      zip: data.zip,
    };

    // upsert EstimateRequest instance
    const estimateRequest = await prisma.estimateRequest.upsert({
      where: {
        id: estimateRequestId || "",
      },
      create: estimateRequestData,
      update: estimateRequestData,
    });

    // push estimate request id to estimateRequestIds if it not already exist in estimateRequestIds
    if (!estimateRequestIds.includes(estimateRequest.id)) {
      estimateRequestIds.push(estimateRequest.id);
    }

    // first delete all existing estimate requests answers and then create new ones
    await prisma.estimateRequestAnswer.deleteMany({
      where: {
        estimateRequestId: estimateRequest.id,
      },
    });

    // create new estimate requests answers
    Object.entries(data.answers).forEach(async ([questionId, item]) => {
      await prisma.estimateRequestAnswer.create({
        data: {
          estimateRequestId: estimateRequest.id,
          questionId: questionId,
          answer: typeof item.answer === "string" ? item.answer : "",
          answers: Array.isArray(item.answer)
            ? JSON.stringify(item.answer)
            : JSON.stringify([]),
          files: JSON.stringify(item.files),
          comment: item.comment,
        },
      });
    });

    // for sending email to mechanic and user
    const mechanicEstimateRequest: EstimateRequestWithRelation =
      await prisma.estimateRequest.findUnique({
        where: {
          id: estimateRequest.id,
        },
        include: {
          query: true,
          vehicle: true,
          service: true,
          estimateRequestAnswers: {
            include: {
              question: true,
            },
          },
          mechanicEstimates: {
            include: {
              mechanic: true,
            },
          },
        },
      });

    // sending email to customer
    const query = (await prisma.query.findUnique({
      where: {
        id: data.queryId,
      },
    })) as Query;

    await sendEmail(
      {
        emailTo: query.email!,
        subject: "Estimate Request",
      },
      <EstimateRequestEmail
        name="Customer"
        type="customer"
        estimateRequest={mechanicEstimateRequest}
      />
    );

    // if action is called for create estimate request
    if (isCreating) {
      data.mechanicsIds.forEach(async (mechanicId: string, index: number) => {
        // check weather mechanic provide services for specific service
        const mechanicService = await prisma.mechanicService.findFirst({
          where: {
            userId: mechanicId,
            serviceId: data.serviceId,
          },
        });

        // mechanic offer services for partucular service, create a=estimate request for it
        if (mechanicService) {
          // create estimate request for mechanic
          await prisma.mechanicEstimate.create({
            data: {
              mechanicId: mechanicId,
              estimateRequestId: estimateRequest.id,
              status: isOwnerMechanic(mechanicId) ? "paid" : "pending",
            },
          });

          // revalidate tags
          revalidateTag(`${mechanicId}-estimates-requests`);

          // sending emails to mechanic
          const mechanic = (await prisma.user.findUnique({
            where: {
              id: mechanicId,
            },
          })) as User;

          await sendEmail(
            {
              emailTo: mechanic.email,
              subject: "Estimate Request",
            },
            <EstimateRequestEmail
              name={mechanic.name as string}
              type="mechanic"
              estimateRequest={mechanicEstimateRequest}
            />
          );
        }
      });
    }

    await prisma.query.update({
      where: {
        id: data.queryId,
      },
      data: {
        state: "order created",
      },
    });

    revalidateTag(`estimates-requests`);

    return {
      success: true,
      response: estimateRequestIds,
    };
  } catch (error: any) {
    return {
      success: false,
      message: error.message,
    };
  }
};

export const upsertUploadEstimate = async (data: UploadEstimateData) => {
  try {
    const mechanicId = await getMechanicId();

    const estimateId = data.estimateId;
    delete data.estimateId;
    const modifiedData = {
      ...data,
      vehicleId: data.vehicleId !== "" ? data.vehicleId : null,
      mechanicId: mechanicId!,
    };

    const estimate = await prisma.uploadEstimate.upsert({
      where: {
        id: estimateId,
      },
      update: modifiedData,
      create: {
        ...modifiedData,
      },
    });

    // await prisma.mechanicUploadEstimate.create({
    //   data: {
    //     mechanicId: mechanicId!,
    //     uploadEstimateId: estimate.id,
    //   },
    // });

    await prisma.query.update({
      where: {
        id: data.queryId,
      },
      data: {
        state: "estimated uploaded",
      },
    });

    // sending emails to mechanics
    if (process.env.NODE_ENV !== "development") {
      const uploadEstimateRequest = (await prisma.uploadEstimate.findUnique({
        where: {
          id: estimate.id,
        },
        include: {
          query: true,
          vehicle: true,
          mechanic: true,
        },
      })) as UploadEstimateWithRelation;

      ownerEmails().forEach((email) => {
        sendEmail(
          {
            emailTo: email,
            subject: "Upload Estimate Request",
          },
          <EstimateUploaded
            type="mechanic"
            estimateRequest={uploadEstimateRequest}
            link={`${process.env.BASE_URL!}/${
              uploadEstimateRequest.mechanic.role
            }/estimates-uploaded/${estimate.id}`}
          />
        );
      });

      // sending email to customer
      const query = (await prisma.query.findUnique({
        where: {
          id: data.queryId,
        },
      })) as Query;

      sendEmail(
        {
          emailTo: query.email,
          subject: "Estimate Request",
        },
        <EstimateUploaded
          type="mechanic"
          estimateRequest={uploadEstimateRequest}
        />
      );
    }

    revalidateTag(`${mechanicId}-uploaded-estimates`);
    revalidateTag(`uploaded-estimates`);

    return {
      success: true,
      id: estimate.id,
    };
  } catch (error: any) {
    return {
      success: false,
      message: error.message,
    };
  }
};

export const addMessage = async (data: MessageData, sender: string) => {
  try {
    const message = await prisma.message.create({
      data: {
        ...data,
        estimateRequestId:
          data.estimateRequestId !== "" ? data.estimateRequestId : null,
        uploadEstimateId:
          data.uploadEstimateId !== "" ? data.uploadEstimateId : null,
      },
    });

    // send estimate request message email notification
    if (message.estimateRequestId || message.uploadEstimateId) {
      sendEstimateRequestMessage(
        sender,
        data.receiverId,
        data.estimateRequestId !== ""
          ? "estimate-requests"
          : "estimates-uploaded",
        data.estimateRequestId !== ""
          ? data.estimateRequestId
          : data.uploadEstimateId
      );

      revalidateTag(`${data.estimateRequestId}-messages`);
      revalidateTag(`${data.uploadEstimateId}-messages`);
    } else {
      sendMessageNotification(sender, data.receiverId);
    }

    return {
      success: true,
    };
  } catch (error: any) {
    return {
      success: false,
      message: error.message,
    };
  }
};

export const createRequestEstimateQuery = async (
  data: RequestEstimateQuery
) => {
  try {
    const query = await prisma.answerQuery.create({
      data: {
        mechanicId: data.mechanicId,
        estimateRequestAnswerId: data.estimateRequestAnswerId,
        answerType: data.answerType,
        query: data.query,
        answer: "",
        files: "",
      },
    });

    const estimateRequest = await prisma.estimateRequest.findUnique({
      where: {
        id: data.estimateRequestId,
      },
      include: {
        query: true,
      },
    });

    if (estimateRequest) {
      await sendProvideAdditionalInfoEmail(
        estimateRequest.query.email!,
        data.query,
        `${process.env.BASE_URL!}/estimate-requests/${query.id}?query=question`,
        estimateRequest.createdAt.toLocaleString("en-US", {
          year: "numeric",
          month: "numeric",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        })
      );
    }

    return {
      success: true,
    };
  } catch (error: any) {
    return {
      success: false,
      message: error.message,
    };
  }
};

export const createCustomAnswerQuery = async (data: AnswerQueryData) => {
  try {
    const query = await prisma.answerQuery.create({
      data: {
        mechanicId: data.mechanicId,
        estimateRequestId: data.estimateRequestId,
        heading: data.heading,
        text: data.text,
        answerType: data.answerType,
        options: JSON.stringify(data.options),
        examples: JSON.stringify(data.examples),
        query: data.query,
        label: data.label,
        placeholder: data.placeholder,
        allowFile: data.allowFile,
        answer: "",
        files: "",
      },
    });

    const estimateRequest = await prisma.estimateRequest.findUnique({
      where: {
        id: data.estimateRequestId,
      },
      include: {
        query: true,
      },
    });

    if (estimateRequest) {
      await sendProvideAdditionalInfoEmail(
        estimateRequest.query.email!,
        data.query,
        `${process.env.BASE_URL!}/estimate-requests/${query.id}?query=custom`,
        estimateRequest.createdAt.toLocaleString("en-US", {
          year: "numeric",
          month: "numeric",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        })
      );
    }

    return {
      success: true,
    };
  } catch (error: any) {
    return {
      success: false,
      message: error.message,
    };
  }
};

export const contactMessageReply = async (
  id: string,
  subject: string,
  message: string
) => {
  try {
    const contactMessage = (await prisma.contactMessage.findUnique({
      where: {
        id,
      },
    })) as ContactMessage;

    // create contact message reply
    await prisma.contactMessageReply.create({
      data: {
        contactMessageId: id,
        message,
      },
    });

    // send email to contact message sender
    await sendEmail(
      {
        emailTo: contactMessage.email,
        subject,
      },
      <ContactMessageReply subject={subject} message={message} />
    );

    revalidateTag("contact-messages");
    revalidateTag(`${id}-contact-message`);
    return {
      success: true,
    };
  } catch (error: any) {
    return {
      success: false,
      message: error.message,
    };
  }
};

export const changeEstimateStatus = async (
  id: string,
  status: "all" | "accepted" | "rejected",
  sections: EstimateSection[],
  acceptedPrice: number
) => {
  try {
    // if status is rejected
    if (status === "rejected") {
      const result = await prisma.$transaction(async (db) => {
        // update estimate request status
        const estimate = await db.estimate.update({
          where: {
            id,
          },
          data: {
            status: "rejected",
          },
        });

        if (estimate.estimateRequestId) {
          await db.estimateRequest.update({
            where: {
              id: estimate.estimateRequestId,
            },
            data: {
              status: "estimate-rejected",
            },
          });
        }

        if (estimate.uploadEstimateId) {
          await db.uploadEstimate.update({
            where: {
              id: estimate.uploadEstimateId,
            },
            data: {
              status: "estimate-rejected",
            },
          });
        }

        // change estimate parts status
        await Promise.all(
          sections.map(async (section) => {
            await db.section.update({
              where: {
                id: section.id,
              },
              data: {
                status: "rejected",
                isResponded: true,
                parts: {
                  updateMany: {
                    where: {
                      sectionId: section.id,
                    },
                    data: {
                      status: "rejected",
                      isResponded: true,
                    },
                  },
                },
              },
            });
          })
        );

        return true;
      });

      if (result) {
        // send email to mechanic regarding estimate status change
        const estimate = (await prisma.estimate.findUnique({
          where: {
            id,
          },
          include: {
            mechanic: true,
          },
        })) as EstimateWithMechanic;

        let url = `${process.env.BASE_URL!}/${estimate.mechanic.role}/`;
        if (estimate.estimateRequestId) {
          url += `estimate-requests/${estimate.estimateRequestId}`;
        } else if (estimate.uploadEstimateId) {
          url += `estimates-uploaded/${estimate.uploadEstimateId}`;
        } else {
          url += `direct-estimates/${estimate.id}`;
        }

        sendEstimateStatusChangeEmail(estimate.mechanic.email, status, url);

        revalidateTag("estimates");
        revalidateTag(`${id}-estimate`);

        return {
          success: true,
          message: "Estimate rejected",
        };
      }

      return {
        success: false,
        message: "Something went wrong",
      };
    } else {
      const result = await prisma.$transaction(async (db) => {
        // update estimate request status
        const estimate = await db.estimate.update({
          where: {
            id,
          },
          data: {
            status: "accepted",
            acceptedPrice: acceptedPrice,
          },
        });

        if (estimate.estimateRequestId) {
          await db.estimateRequest.update({
            where: {
              id: estimate.estimateRequestId,
            },
            data: {
              status: "estimate-accepted",
            },
          });
        }

        if (estimate.uploadEstimateId) {
          await db.uploadEstimate.update({
            where: {
              id: estimate.uploadEstimateId,
            },
            data: {
              status: "estimate-accepted",
            },
          });
        }

        // update estimate parts status
        await Promise.all(
          sections.map(async (section: EstimateSection) => {
            await db.section.update({
              where: {
                id: section.id,
              },
              data: {
                status: section.status,
                isResponded: true,
                parts: {
                  update: section.parts.map((part) => ({
                    where: {
                      // sectionId: section.id,
                      id: part.id,
                    },
                    data: {
                      status: part.status,
                      isResponded: true,
                    },
                  })),
                },
              },
            });
          })
        );

        return true;
      });

      if (result) {
        // send email to mechanic regarding estimate status change
        const estimate = (await prisma.estimate.findUnique({
          where: {
            id,
          },
          include: {
            mechanic: true,
          },
        })) as EstimateWithMechanic;

        let url = `${process.env.BASE_URL!}/${estimate.mechanic.role}/`;
        if (estimate.estimateRequestId) {
          url += `estimate-requests/${estimate.estimateRequestId}`;
        } else if (estimate.uploadEstimateId) {
          url += `estimates-uploaded/${estimate.uploadEstimateId}`;
        } else {
          url += `direct-estimates/${estimate.id}`;
        }

        sendEstimateStatusChangeEmail(
          estimate.mechanic.email,
          status === "all" ? "accepted" : status,
          url
        );

        revalidateTag("estimates");
        revalidateTag(`${id}-estimate`);

        return {
          success: true,
          message: "Estimate accepted",
        };
      }

      return {
        success: false,
        message: "Something went wrong",
      };
    }
  } catch (error: any) {
    return {
      success: false,
      message: error.message,
    };
  }
};

export const estimatePayout = async (
  id: string,
  paymentMethod: "wallet" | "both" | "card",
  userId: string
) => {
  const session = await getSession();

  if (!session?.user) {
    return {
      success: false,
      message: "Not authenticated",
    };
  }

  try {
    const estimate = (await prisma.estimate.findUnique({
      where: {
        id,
      },
      include: {
        mechanic: true,
        checkout: true,
        estimateRequest: {
          include: {
            query: true,
          },
        },
        sections: {
          include: {
            parts: true,
          },
        },
      },
    })) as EstimateWithRequest;

    if (!estimate) {
      return {
        success: false,
        message: "Estimate not found",
      };
    }

    if (estimate.checkout) {
      // delete old checkout session from database.
      await prisma.paymentIntent.delete({
        where: {
          id: estimate.checkout.id,
        },
      });
    }

    // calculate accepted price
    const acceptedPrice = estimate.sections.reduce(
      (total: number, section: EstimateSection) => {
        if (section.status === "accepted") {
          total += section.workingHours * section.hourlyRate;
        }
        total += section.parts.reduce(
          (partTotal: number, part: EstimatePartItem) => {
            if (part.status === "accepted") {
              partTotal += Number(part.price) * Number(part.quantity);
            }
            return partTotal;
          },
          0
        );
        return total;
      },
      0
    );

    // fetch user wallet
    const wallet = (await prisma.wallet.findUnique({
      where: {
        userId,
      },
    })) as Wallet;

    const walletBalance = Number(wallet.balance);

    if (paymentMethod === "wallet") {
      // check if user has enough balance in wallet
      if (walletBalance < acceptedPrice) {
        return {
          success: false,
          message: "Insufficient balance in wallet",
        };
      }

      const result = await walletTransactions({
        userId,
        walletBalance,
        amount: acceptedPrice,
        estimateId: id,
        type: "estimate-payment",
      });

      // check weather the user of estimate is reffer by someone else
      await handleRefferalTransfer({
        userEmail: estimate?.estimateRequest?.query?.email!,
        estimateId: estimate.id,
        totalAmountPaid: acceptedPrice,
      });

      return {
        success: true,
        message: "Payment captured successfully!",
      };
    } else if (paymentMethod === "both") {
      // do payment for wallet balance
      await walletTransactions({
        userId,
        walletBalance,
        amount: walletBalance,
        estimateId: id,
        type: "partial-estimate-payment",
      });

      // calculate remaining amount after wallet balance
      const remainingAmount = acceptedPrice - walletBalance;

      // create payment intent for remaining amount
      const url = await cardTransactions({
        userId,
        userEmail: session.user.email,
        amount: remainingAmount,
        estimateId: id,
        description: "Partial payment for accepted estimated amount",
      });

      await handleRefferalTransfer({
        userEmail: estimate?.estimateRequest?.query?.email!,
        estimateId: estimate.id,
        totalAmountPaid: acceptedPrice,
      });

      return {
        success: true,
        message: `Checkout session created successfully for partial payment of ${remainingAmount.toFixed(
          2
        )}. You will be redirected to stripe hosted checkout page for payment.`,
        link: url,
      };
    } else {
      // arrange parts into stripe checkout description
      // const stripeDescription = estimate.parts
      //   .filter((part) => part.status !== "rejected")
      //   .map(
      //     (part: EstimatePart) =>
      //       `${part.name} - ${part.quantity} x $${part.price} = $${(
      //         Number(part.quantity) * Number(part.price)
      //       ).toFixed(2)}`
      //   )
      //   .join("\n");
      // .join(", ");;
      const stripeDescription = "Payment for accepted estimated amount";

      // create payment intent for estimated amount
      const url = await cardTransactions({
        userId,
        userEmail: session.user.email,
        amount: acceptedPrice,
        estimateId: id,
        description: stripeDescription,
      });

      return {
        success: true,
        message:
          "Checkout session created successfully. You will be redirected to stripe hosted checkout page for payment.",
        link: url,
      };
    }
  } catch (error: any) {
    return {
      success: false,
      message: error.message,
    };
  }
};

export const createCheckoutSession = async (data: {
  amount: number;
  name: string;
  description: string;
  type: "topup" | "estimate";
  userId: string;
  payloadId?: string;
  customerEmail?: string;
}) => {
  try {
    if (!data.customerEmail) {
      const user = (await prisma.user.findUnique({
        where: {
          id: data.userId,
        },
        select: {
          id: true,
          email: true,
        },
      })) as User;

      data.customerEmail = user.email;
    }

    const checkout = await createSession({
      amount: data.amount,
      name: data.name,
      description: data.description,
      type: data.type,
      payloadId: data.payloadId,
      customerEmail: data.customerEmail,
    });

    // creating payment intent in database
    await prisma.paymentIntent.create({
      data: {
        userId: data.userId,
        intentId: checkout.id,
        estimateId: data.payloadId,
        amount: data.amount.toFixed(2),
        applicationFee: "0",
      },
    });

    return {
      success: true,
      message:
        "Checkout session created. You will redirected to stripe checkout page to do payment.",
      link: checkout.url,
    };
  } catch (error: any) {
    return {
      success: false,
      message: error.message,
    };
  }
};

export const walletTransactions = async (data: {
  userId: string;
  walletBalance: number;
  amount: number;
  estimateId?: string;
  type: string;
}) => {
  return await prisma.$transaction(async (db) => {
    // deduct amount from user wallet
    await db.wallet.update({
      where: {
        userId: data.userId,
      },
      data: {
        balance: (data.walletBalance - data.amount).toFixed(2),
      },
    });

    revalidateTag(`${data.userId}-wallet`);

    // create transaction
    await db.transaction.create({
      data: {
        userId: data.userId,
        estimateId: data.estimateId,
        type: data.type,
        amount: data.amount.toFixed(2),
        availableAt: new Date(),
        creditedAt: new Date(),
      },
    });

    revalidateTag(`${data.userId}-transactions`);

    return true;
  });
};

export const handleRefferalTransfer = async (data: {
  userEmail: string;
  estimateId: string;
  totalAmountPaid: number;
}) => {
  // check weather the user of estimate is reffer by someone else
  const user = (await prisma.user.findUnique({
    where: {
      email: data.userEmail,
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
        availableAt.setDate(availableAt.getDate() + referralActiveDays()); // after 40 days the amount will be transferred to wallet

        // create new transaction for this successful estimate payment
        await prisma.transaction.create({
          data: {
            userId: refferal.id,
            referralUserId: user.id,
            estimateId: data.estimateId,
            type: "referral",
            amount: (
              (referralPercentage() / 100) *
              data.totalAmountPaid
            ).toFixed(2),
            availableAt: availableAt,
          },
        });

        revalidateTag(`${refferal.id}-wallet`);
        revalidateTag(`${refferal.id}-transactions`);
      }
    }
  }
};

const cardTransactions = async (data: {
  userId: string;
  userEmail: string;
  amount: number;
  estimateId: string;
  description: string;
}) => {
  // create stripe checkout session object
  const checkout = await createSession({
    amount: data.amount,
    name: "Repair Estimate",
    description: data.description,
    type: "estimate",
    payloadId: data.estimateId,
    customerEmail: data.userEmail,
  });

  // creating payment intent in database
  await prisma.paymentIntent.create({
    data: {
      userId: data.userId,
      intentId: checkout.id,
      estimateId: data.estimateId,
      amount: data.amount.toFixed(2),
      applicationFee: "0",
    },
  });

  return checkout.url;
};
