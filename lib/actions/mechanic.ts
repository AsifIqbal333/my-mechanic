"use server";

import prisma from "@/lib/prisma";
import {
  AppsToShare,
  Make,
  MechanicEstimate,
  TimeSlot,
  User,
  Wallet,
} from "@/prisma/client";
import { revalidateTag } from "next/cache";
import {
  sendAdditionalInfoProvidedEmail,
  sendEstimateCreatedEmail,
} from "./emails";
import { getEstimatorOfMechanic } from "../fetchers";
import {
  EstimatePartItem,
  EstimateSection,
  EstimateWithEstimateRequest,
  FormattedSchedule,
  SelectedSlots,
  SlotTime,
  TimeSlotData,
  WorkingHours,
} from "@/types";
import { createAccount, createAccountLink } from "./stripe";
import { estimateFee, getEstimateTotal, isOwnerMechanic } from "../utils";
import { handleRefferalTransfer, walletTransactions } from "./service";

export const upsertMechanicMake = async (
  mechanicMakeId: string,
  active: boolean
) => {
  try {
    const mechanicMake = await prisma.mechanicMake.update({
      where: {
        id: mechanicMakeId,
      },
      data: {
        active,
      },
    });

    revalidateTag(`${mechanicMake.userId}-makes`);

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
export const upsertMechanicService = async (
  mechanicServiceId: string,
  active: boolean
) => {
  try {
    const mechanicService = await prisma.mechanicService.update({
      where: {
        id: mechanicServiceId,
      },
      data: {
        active,
      },
    });

    revalidateTag(`${mechanicService.userId}-services`);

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

export const upsertMechanicServiceArea = async (
  userId: string,
  serviceAreaId: string,
  type: "add" | "delete"
) => {
  try {
    if (type === "add") {
      await prisma.mechanicServiceArea.create({
        data: {
          userId,
          serviceAreaId,
        },
      });
    } else {
      await prisma.mechanicServiceArea.deleteMany({
        where: { userId, serviceAreaId },
      });
    }

    revalidateTag(`service-areas`);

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

export const updateAdditionalInfoQuery = async (data: {
  id: string;
  estimateRequestId: string;
  answer: string;
  answers: string;
  files: string;
  comment: string;
}) => {
  try {
    const query = await prisma.answerQuery.update({
      where: {
        id: data.id,
      },
      data: {
        answer: data.answer,
        answers: data.answers,
        files: data.files,
        comment: data.comment,
      },
    });

    revalidateTag(`${data.estimateRequestId}-estimate-request`);

    // send email to mechanic
    const mechanic = (await prisma.user.findUnique({
      where: {
        id: query.mechanicId,
      },
    })) as User;

    await sendAdditionalInfoProvidedEmail(
      mechanic.email,
      `${process.env.BASE_URL!}/${mechanic.role}/estimate-requests/${
        data.estimateRequestId
      }`
    );

    // send email to estimator of mechanic if exist
    const estimator = await getEstimatorOfMechanic(mechanic.id);

    if (estimator) {
      await sendAdditionalInfoProvidedEmail(
        estimator.user.email,
        `${process.env.BASE_URL!}/estimator/estimate-requests/${
          data.estimateRequestId
        }`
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

export const createEstimate = async (data: {
  mechanicId: string;
  estimateRequestId?: string | null;
  uploadEstimateId?: string | null;
  sections: EstimateSection[];
  vehicleId: string | null;
  user: { email: string; phone: string };
  timeSlots: TimeSlotData[] | null;
}) => {
  try {
    const price = getEstimateTotal(data.sections).toFixed(2);

    const expireDate = new Date();
    expireDate.setDate(expireDate.getDate() + 30);

    const result = await prisma.$transaction(async (db) => {
      const estimate = await db.estimate.create({
        data: {
          mechanicId: data.mechanicId,
          estimateRequestId: data.estimateRequestId,
          uploadEstimateId: data.uploadEstimateId,
          price: Number(price),
          vehicleId: data.vehicleId ?? null,
          expiredAt: expireDate,
          // sections: {
          //   create: data.sections.map((section) => ({
          //     type: section.type,
          //     title: section.title,
          //     price: Number(section.price),
          //     priority: section.priority,
          //     workingHours: section.workingHours,
          //     hourlyRate: section.hourlyRate,
          //     parts: {
          //       create: section.parts
          //         .filter((i) => !i.parentPartId)
          //         .map((part) => ({
          //           name: part.name,
          //           quantity: String(part.quantity),
          //           price: Number(part.price),
          //           link: part.link,
          //           showLink: part.showLink,
          //           required: part.required,
          //           workingHours:
          //             part.workingHours != 0 ? part.workingHours : null,
          //           subParts: {
          //             create: section.parts
          //               .filter((p) => p.parentPartId == part.id)
          //               .map((subPart) => ({
          //                 name: subPart.name,
          //                 quantity: String(subPart.quantity),
          //                 price: Number(subPart.price),
          //                 link: subPart.link,
          //                 showLink: subPart.showLink,
          //                 workingHours: null,
          //               })),
          //           },
          //         })),
          //     },
          //   })),
          // },
        },
      });

      // create sections for estimate
      for (const section of data.sections) {
        const sectionItem = await db.section.create({
          data: {
            estimateId: estimate.id,
            type: section.type,
            title: section.title,
            price: getEstimateTotal([section]).toFixed(2),
            priority: section.priority,
            workingHours: section.workingHours,
            hourlyRate: section.hourlyRate,
          },
        });

        for (const part of section.parts.filter((i) => !i.parentPartId)) {
          const partItem = await db.partItem.create({
            data: {
              sectionId: sectionItem.id,
              name: part.name,
              quantity: String(part.quantity),
              price: Number(part.price),
              link: part.link,
              showLink: part.showLink,
              required: part.required,
              workingHours: part.workingHours != 0 ? part.workingHours : null,
            },
          });

          for (const subPart of section.parts.filter(
            (p) => p.parentPartId == part.id
          )) {
            await db.partItem.create({
              data: {
                sectionId: sectionItem.id,
                parentPartId: partItem.id,
                name: subPart.name,
                quantity: String(subPart.quantity),
                price: Number(subPart.price),
                link: subPart.link,
                showLink: subPart.showLink,
                workingHours: null,
              },
            });
          }
        }
      }

      // check if user details are set
      if (data.user.email || data.user.phone) {
        await db.userEstimate.create({
          data: {
            estimateId: estimate.id,
            email: data.user.email,
            phone: data.user.phone,
          },
        });

        // charge mechanic for creating estimate
        // check if mechanic is owner or not
        if (!isOwnerMechanic(data.mechanicId)) {
          const fee = estimateFee();

          const wallet = (await db.wallet.findUnique({
            where: {
              userId: data.mechanicId,
            },
          })) as Wallet;

          // update wallet balance
          await db.wallet.update({
            where: {
              id: wallet.id,
            },
            data: {
              balance: (Number(wallet.balance) - fee).toFixed(2),
            },
          });

          revalidateTag(`${data.mechanicId}-wallet`);

          // create transaction
          await db.transaction.create({
            data: {
              userId: data.mechanicId,
              estimateId: estimate.id,
              type: "charge",
              amount: fee.toFixed(2),
              availableAt: new Date(),
              creditedAt: new Date(),
              // description: `Charge for creating estimate ${estimate.id}`,
            },
          });

          revalidateTag(`${data.mechanicId}-transactions`);
        }
      }

      if (data.estimateRequestId) {
        await db.estimateRequest.update({
          where: {
            id: data.estimateRequestId,
          },
          data: {
            status: "estimate-created",
          },
        });
      }

      if (data.uploadEstimateId) {
        await db.uploadEstimate.update({
          where: {
            id: data.uploadEstimateId,
          },
          data: {
            status: "estimate-created",
          },
        });
      }

      // create new time slots
      if (data.timeSlots) {
        const timeSlotsData = data.timeSlots.map((slot) => {
          return {
            ...slot,
            estimateId: estimate.id,
          };
        });

        await db.timeSlot.createMany({
          data: timeSlotsData,
          skipDuplicates: true,
        });

        revalidateTag(`${data.mechanicId}-time-slots`);
      }

      return {
        success: true,
        estimate,
      };
    });
    let link = "";
    let estiamteId = "";
    if (result.success) {
      estiamteId = result.estimate.id;
      link = `${process.env.BASE_URL!}/estimate/${result.estimate.id}`;

      // send email to customer about estimate has been created
      if (data.estimateRequestId) {
        const estimateRequest = await prisma.estimateRequest.findUnique({
          where: {
            id: data.estimateRequestId!,
          },
          include: {
            query: true,
          },
        });

        if (estimateRequest && process.env.NODE_ENV !== "development") {
          await sendEstimateCreatedEmail(
            estimateRequest.query.email!,
            link,
            "created",
            "customer"
          );

          revalidateTag(`${data.estimateRequestId}-estimate-request`);
        }
      }

      if (data.uploadEstimateId) {
        const uploadEstimate = await prisma.uploadEstimate.findUnique({
          where: {
            id: data.uploadEstimateId!,
          },
          include: {
            query: true,
          },
        });

        if (uploadEstimate && process.env.NODE_ENV !== "development") {
          await sendEstimateCreatedEmail(
            uploadEstimate.query.email!,
            link,
            "created",
            "customer"
          );

          revalidateTag(`${data.uploadEstimateId}-uploaded-estimate`);
        }
      }

      // send email to user with estimate created with link
      const userEstimate = await prisma.userEstimate.findUnique({
        where: {
          estimateId: result.estimate.id,
        },
      });
      if (
        userEstimate &&
        userEstimate.email &&
        process.env.NODE_ENV !== "development"
      ) {
        await sendEstimateCreatedEmail(
          userEstimate.email,
          link,
          "created",
          "direct"
        );
      }
    }

    revalidateTag(`estimates`);
    revalidateTag(`${data.mechanicId}-estimates`);

    return {
      success: true,
      link,
      id: estiamteId,
    };
  } catch (error: any) {
    return {
      success: false,
      message: error.message,
    };
  }
};

export const updateEstimate = async (data: {
  estimateId: string;
  sections: EstimateSection[];
  vehicleId: string | null;
  user: { email: string; phone: string };
  timeSlots: TimeSlotData[] | null;
}) => {
  try {
    // const price = data.sections
    //   .reduce((acc, item) => acc + item.price, 0)
    //   .toFixed(2);
    const price = getEstimateTotal(data.sections).toFixed(2);

    const result = await prisma.$transaction(async (db) => {
      // Find all sections for the estimate
      const sections = await db.section.findMany({
        where: { estimateId: data.estimateId },
        select: { id: true },
      });

      // Delete all parts corresponding to the sections
      await db.partItem.deleteMany({
        where: { sectionId: { in: sections.map((section) => section.id) } },
      });

      // Delete all sections
      await db.section.deleteMany({
        where: { estimateId: data.estimateId },
      });

      // update estimate price and sections and their associated part items
      const estimate = await db.estimate.update({
        where: {
          id: data.estimateId,
        },
        data: {
          price: Number(price),
          vehicleId: data.vehicleId,
          // sections: {
          //   create: data.sections.map((section) => ({
          //     type: section.type,
          //     title: section.title,
          //     price: Number(section.price),
          //     priority: section.priority,
          //     workingHours: section.workingHours,
          //     hourlyRate: section.hourlyRate,
          //     parts: {
          //       create: section.parts.map((part) => ({
          //         name: part.name,
          //         quantity: String(part.quantity),
          //         price: Number(part.price),
          //         link: part.link,
          //         showLink: part.showLink,
          //         required: part.required,
          //         workingHours:
          //           part.workingHours != 0 ? part.workingHours : null,
          //       })),
          //     },
          //   })),
          // },
        },
      });

      // create sections for estimate
      for (const section of data.sections) {
        const sectionItem = await db.section.create({
          data: {
            estimateId: estimate.id,
            type: section.type,
            title: section.title,
            price: getEstimateTotal([section]).toFixed(2),
            priority: section.priority,
            workingHours: section.workingHours,
            hourlyRate: section.hourlyRate,
          },
        });

        for (const part of section.parts.filter((i) => !i.parentPartId)) {
          const partItem = await db.partItem.create({
            data: {
              sectionId: sectionItem.id,
              name: part.name,
              quantity: String(part.quantity),
              price: Number(part.price),
              link: part.link,
              showLink: part.showLink,
              required: part.required,
              workingHours: part.workingHours != 0 ? part.workingHours : null,
            },
          });

          for (const subPart of section.parts.filter(
            (p) => p.parentPartId == part.id
          )) {
            await db.partItem.create({
              data: {
                sectionId: sectionItem.id,
                parentPartId: partItem.id,
                name: subPart.name,
                quantity: String(subPart.quantity),
                price: Number(subPart.price),
                link: subPart.link,
                showLink: subPart.showLink,
                workingHours: null,
              },
            });
          }
        }
      }

      // update user estimate if exist
      const userEstimate = await db.userEstimate.findUnique({
        where: {
          estimateId: data.estimateId,
        },
        select: {
          id: true,
        },
      });
      if (userEstimate) {
        await db.userEstimate.update({
          where: {
            estimateId: data.estimateId,
          },
          data: {
            email: data.user.email,
            phone: data.user.phone,
          },
        });
      }

      // delete all existing time slots for this job
      if (data.timeSlots) {
        await db.timeSlot.deleteMany({
          where: {
            estimateId: data.estimateId,
          },
        });

        const timeSlotsData = data.timeSlots.map((slot) => {
          return {
            ...slot,
            mechanicId: estimate.mechanicId,
            estimateId: data.estimateId,
          };
        });

        await db.timeSlot.createMany({
          data: timeSlotsData,
          skipDuplicates: true,
        });

        revalidateTag(`${estimate.mechanicId}-time-slots`);
      }

      return {
        success: true,
        estimate,
      };
    });

    let link = "";
    if (result.success) {
      link = `${process.env.BASE_URL!}/estimate/${result.estimate.id}`;

      // send email to customer about estimate has been updated
      if (result.estimate.estimateRequestId) {
        const estimateRequest = await prisma.estimateRequest.findFirst({
          where: {
            id: result.estimate.estimateRequestId,
          },
          include: {
            query: true,
          },
        });

        if (estimateRequest && process.env.NODE_ENV !== "development") {
          await sendEstimateCreatedEmail(
            estimateRequest.query.email!,
            link,
            "updated",
            "customer"
          );

          revalidateTag(
            `${result.estimate.estimateRequestId}-estimate-request`
          );
        }
      }

      if (result.estimate.uploadEstimateId) {
        const uploadEstimate = await prisma.uploadEstimate.findFirst({
          where: {
            id: result.estimate.uploadEstimateId,
          },
          include: {
            query: true,
          },
        });

        if (uploadEstimate && process.env.NODE_ENV !== "development") {
          await sendEstimateCreatedEmail(
            uploadEstimate.query.email!,
            link,
            "updated",
            "customer"
          );

          revalidateTag(
            `${result.estimate.uploadEstimateId}-uploaded-estimate`
          );
        }
      }

      // send email to user with estimate updated with link
      const userEstimate = await prisma.userEstimate.findFirst({
        where: {
          estimateId: result.estimate.id,
        },
      });
      if (
        userEstimate &&
        userEstimate.email &&
        process.env.NODE_ENV !== "development"
      ) {
        await sendEstimateCreatedEmail(
          userEstimate.email,
          link,
          "updated",
          "direct"
        );
      }

      revalidateTag(`estimates`);
      revalidateTag(`${result.estimate.mechanicId}-estimates`);
      revalidateTag(`${data.estimateId}-estimate`);
    }

    return {
      success: true,
      link,
    };
  } catch (error: any) {
    return {
      success: false,
      message: error.message,
    };
  }
};

export const createUserEstimate = async (data: {
  estimateId: string;
  email: string;
}) => {
  if (!data.email) {
    return {
      success: false,
      message: "Please fill in user email address.",
    };
  }
  try {
    await prisma.userEstimate.create({
      data: {
        estimateId: data.estimateId,
        email: data.email,
      },
    });

    if (process.env.NODE_ENV !== "development") {
      await sendEstimateCreatedEmail(
        data.email,
        `${process.env.BASE_URL!}/estimate/${data.estimateId}`,
        "created",
        "direct"
      );
    }

    const estimate = await prisma.estimate.findUnique({
      where: {
        id: data.estimateId,
      },
      select: {
        id: true,
        mechanicId: true,
      },
    });

    revalidateTag(`estimates`);
    revalidateTag(`${estimate?.mechanicId}-estimates`);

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

export const generateOnboardingLink = async (mechanicId: string) => {
  try {
    let stripe = await prisma.stripe.findUnique({
      where: {
        userId: mechanicId,
      },
    });

    if (!stripe) {
      const mechanic = (await prisma.user.findUnique({
        where: {
          id: mechanicId,
        },
        select: {
          id: true,
          email: true,
        },
      })) as User;

      const account = await createAccount(mechanic.email);

      stripe = await prisma.stripe.create({
        data: {
          userId: mechanicId,
          accountId: account.id,
        },
      });
    }

    const accountLink = await createAccountLink(stripe.accountId);

    return {
      success: true,
      message:
        "Stripe onboarding link generated successfully. You will be redirected to Stripe to connect your bank account.",
      link: accountLink.url,
    };
  } catch (error: any) {
    return {
      success: false,
      message: error.message,
    };
  }
};

export const payForEstimate = async (
  mechanicId: string,
  mechanicEstimateId: string,
  estimateId: string,
  price: number
) => {
  const wallet = await prisma.wallet.findUnique({
    where: {
      userId: mechanicId,
    },
  });

  if (!wallet) {
    return {
      success: false,
      message: "Wallet not found",
    };
  }

  const walletBalance = Number(wallet.balance);
  // check if user has enough balance in wallet
  if (walletBalance < price) {
    return {
      success: false,
      message: "Insufficient balance in wallet",
    };
  }

  const mechanicEstimate = await prisma.mechanicEstimate.findUnique({
    where: {
      id: mechanicEstimateId,
    },
  });

  if (!mechanicEstimate) {
    return {
      success: false,
      message: "Mechanic estimate not found",
    };
  }

  const estimate = await prisma.estimate.findUnique({
    where: {
      id: estimateId,
    },
  });

  if (!mechanicEstimate) {
    return {
      success: false,
      message: "Estimate not found",
    };
  }

  const result = await walletTransactions({
    userId: wallet.userId,
    walletBalance,
    amount: price,
    estimateId,
    type: "view-charge",
  });

  if (!result) {
    return {
      success: false,
      message: "Payment failed. Please try again later.",
    };
  }

  // update mechanic estimate status
  await prisma.mechanicEstimate.update({
    where: {
      id: mechanicEstimateId,
    },
    data: {
      status: "paid",
    },
  });

  return {
    success: true,
    message: "Payment successful",
  };
};

export const updateSchedule = async (
  mechanicId: string,
  schedule: FormattedSchedule[]
) => {
  try {
    // Begin a transaction to handle all database operations
    await prisma.$transaction(async (tx) => {
      // Delete all existing schedules for this mechanic
      await tx.workingSchedule.deleteMany({
        where: { mechanicId },
      });

      // Insert the new schedules
      if (schedule.length > 0) {
        await tx.workingSchedule.createMany({
          data: schedule.map((slot) => ({
            mechanicId,
            dayOfWeek: slot.dayOfWeek,
            startTime: slot.startTime,
            endTime: slot.endTime,
            slotOrder: slot.slotOrder,
          })),
        });
      }
    });

    revalidateTag(`${mechanicId}-working-schedule`);

    return {
      success: true,
      message: "Your working hours have been saved successfully.",
    };
  } catch (error: any) {
    return {
      success: false,
      message: error.message,
    };
  }
};

export const upsertMechanicEvent = async (data: {
  event: TimeSlotData | { startTime: Date; endTime: Date; reason?: string };
  id?: string;
}) => {
  try {
    let slot: TimeSlot | null = null;
    if (data.id) {
      slot = await prisma.timeSlot.update({
        where: {
          id: data.id,
        },
        data: {
          startTime: data.event.startTime,
          endTime: data.event.endTime,
          reason: data.event.reason,
        },
      });
    } else {
      slot = await prisma.timeSlot.create({
        data: data.event as TimeSlotData,
      });
    }

    revalidateTag(`${slot.mechanicId}-time-slots`);

    return {
      success: true,
      message: `${data.id ? "Event" : "New event"} has been ${
        data.id ? "updated" : "created"
      }.`,
      response: slot,
    };
  } catch (error: any) {
    return {
      success: false,
      message: error.message,
    };
  }
};

export const deleteMechanicEvent = async (id: string) => {
  try {
    const slot = await prisma.timeSlot.findUnique({
      where: {
        id,
      },
      select: {
        id: true,
        mechanicId: true,
      },
    });

    await prisma.timeSlot.delete({
      where: {
        id: id,
      },
    });

    revalidateTag(`${slot?.mechanicId}-time-slots`);

    return {
      success: true,
      message: `Event has been deleted.`,
    };
  } catch (error: any) {
    return {
      success: false,
      message: error.message,
    };
  }
};

export const insertAppsToShare = async (mechanicId: string) => {
  try {
    const dataToInsert: {
      mechanicId: string;
      appName: string;
      status: boolean;
    }[] = [];

    dataToInsert.push(
      {
        mechanicId: mechanicId,
        appName: "Message",
        status: true,
      },
      {
        mechanicId: mechanicId,
        appName: "WhatsApp",
        status: true,
      },
      {
        mechanicId: mechanicId,
        appName: "Telegram",
        status: true,
      },
      {
        mechanicId: mechanicId,
        appName: "Messenger",
        status: true,
      },
      {
        mechanicId: mechanicId,
        appName: "Mail",
        status: true,
      }
    );

    await prisma.appsToShare.createMany({
      data: dataToInsert,
    });

    revalidateTag(`${mechanicId}-apps`);

    return {
      success: true,
      message: `Apps has been added.`,
    };
  } catch (error: any) {
    return {
      success: false,
      message: error.message,
    };
  }
};

export const updateAppsToShare = async (apps: AppsToShare[]) => {
  try {
    for (const app of apps) {
      await prisma.appsToShare.update({
        where: {
          id: app.id,
        },
        data: {
          status: app.status,
        },
      });
    }

    revalidateTag(`${apps[0].mechanicId}-apps`);

    return {
      success: true,
      message: `Sharing apps have been customized.`,
    };
  } catch (error: any) {
    return {
      success: false,
      message: error.message,
    };
  }
};

export const createServiceArea = async (data: {
  zipCode: string;
  mechanicId: string;
}) => {
  try {
    const oldServiceArea = await prisma.serviceArea.findFirst({
      where: {
        zipCode: data.zipCode,
      },
    });
    if (oldServiceArea) {
      return {
        success: false,
        message: oldServiceArea.active
          ? "Zip code already exists"
          : "You are not allowed to add this zip code.",
      };
    }
    const result = await prisma.$transaction(async (db) => {
      const serviceArea = await db.serviceArea.create({
        data: {
          zipCode: data.zipCode,
          active: true,
        },
      });

      await db.mechanicServiceArea.create({
        data: {
          userId: data.mechanicId,
          serviceAreaId: serviceArea.id,
        },
      });
    });

    revalidateTag(`service-areas`);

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

export const completeEstimate = async (data: {
  estimateId: string;
  price: number;
}) => {
  try {
    // update estimate request status
    await prisma.estimate.update({
      where: {
        id: data.estimateId,
      },
      data: {
        status: "completed",
        finalPrice: data.price,
        completedAt: new Date(),
      },
    });

    const estimate = (await prisma.estimate.findUnique({
      where: {
        id: data.estimateId,
      },
      include: {
        estimateRequest: {
          include: {
            query: true,
          },
        },
      },
    })) as EstimateWithEstimateRequest;

    // check weather the user of estimate is reffer by someone else
    await handleRefferalTransfer({
      userEmail: estimate?.estimateRequest?.query?.email!,
      estimateId: data.estimateId,
      totalAmountPaid: data.price,
    });

    revalidateTag("estimates");
    revalidateTag(`${data.estimateId}-estimate`);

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
