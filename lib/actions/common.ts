"use server";

import prisma from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { getMechanicId } from "../fetchers";
import {
  ContactMessageFormData,
  EstimateWithMechanic,
  Estimator,
  QueryData,
  QuestionFile,
  TransportDBData,
  UserVehicle,
  VehicleData,
} from "@/types";
import { hash } from "bcrypt";
import { revalidateTag } from "next/cache";
import {
  sendContactUsEmailToAdmin,
  sendEstimateTimeSlotSelected,
  sendNewCarRentalRequest,
} from "./emails";
import { format } from "date-fns";

export const addQuery = async (data: QueryData) => {
  try {
    const mechanicId = await getMechanicId();
    const queryId = data.queryId;

    delete data.queryId;

    // const query = await prisma.query.create({
    //   data: {
    //     mechanicId,
    //     ...data,
    //   },
    // });
    const query = await prisma.query.upsert({
      where: {
        id: queryId,
      },
      update: data,
      create: {
        mechanicId,
        ...data,
      },
    });

    return {
      success: true,
      id: query.id,
    };
  } catch (error: any) {
    return {
      success: false,
      message: error.message,
    };
  }
};

export const addVehicle = async (data: VehicleData) => {
  try {
    const vehicleId = data.vehicleId;

    delete data.vehicleId;

    const vehicle = await prisma.vehicle.upsert({
      where: {
        id: vehicleId,
      },
      update: data,
      // @ts-ignore
      create: data,
    });

    return {
      success: true,
      id: vehicle.id,
    };
  } catch (error: any) {
    return {
      success: false,
      message: error.message,
    };
  }
};

export const upsertEstimator = async (data: Estimator) => {
  try {
    let userId = null;

    if (data.password) {
      let userData = {
        email: data.email,
        name: data.name,
        phone: data.phone,
        role: "estimator",
        password: await hash(data.password, 10),
      };

      const user = await prisma.user.upsert({
        where: {
          email: data.email,
        },
        update: userData,
        create: userData,
      });

      userId = user.id;
    } else {
      let userData = {
        email: data.email,
        name: data.name,
        phone: data.phone,
        role: "estimator",
      };

      const user = await prisma.user.upsert({
        where: {
          email: data.email,
        },
        update: userData,
        create: userData,
      });

      userId = user.id;
    }

    const estimator = await prisma.estimator.upsert({
      where: {
        id: data.id,
      },
      update: {},
      create: {
        mechanicId: data.mechanicId,
        userId,
      },
    });

    revalidateTag(`${data.mechanicId}-estimator`);
    revalidateTag(`users`);

    return {
      success: true,
      id: estimator.id,
    };
  } catch (error: any) {
    return {
      success: false,
      message:
        error.code === "P2002" ? "Email is already taken" : error.message,
    };
  }
};

export const truncateTransportDatabase = async () => {
  try {
    await prisma.vehicle.deleteMany({});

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

export const addVehicles = async (data: TransportDBData[]) => {
  try {
    await prisma.vehicle.createMany({
      data: data,
    });
    revalidateTag("vehicles");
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

export const saveContactMessage = async (data: ContactMessageFormData) => {
  try {
    const message = await prisma.contactMessage.create({
      data: {
        ...data,
        files: JSON.stringify(data.files),
      },
    });

    if (message) {
      await sendContactUsEmailToAdmin(message.id, "contact");
    }

    revalidateTag("contact-messages");
    return {
      success: true,
      message:
        "Thanks for your message. One of our representive will contact you soon.",
    };
  } catch (error: any) {
    return {
      success: false,
      message: error.message,
    };
  }
};
export const saveFeedback = async (data: {
  userId: string;
  subject: string;
  message: string;
  files: QuestionFile[];
}) => {
  try {
    const message = await prisma.feedback.create({
      data: {
        userId: data.userId,
        subject: data.subject,
        message: data.message,
        files: JSON.stringify(data.files),
      },
    });

    if (message) {
      await sendContactUsEmailToAdmin(message.id, "feedback");
    }

    revalidateTag("feedbacks");
    return {
      success: true,
      message:
        "Thanks for your message. One of our representive will contact you soon.",
    };
  } catch (error: any) {
    return {
      success: false,
      message: error.message,
    };
  }
};

export const viewedEstimateRequest = async (id: string, mechanicId: string) => {
  try {
    await prisma.mechanicEstimate.update({
      where: {
        id,
      },
      data: {
        viewed: true,
      },
    });

    revalidateTag(`estimates-requests`);
    revalidateTag(`${mechanicId}-estimates-requests`);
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

export const addUserVehicle = async (userId: string, data: UserVehicle) => {
  try {
    const tranport = await prisma.vehicle.findFirst({
      where: {
        ...data,
      },
    });

    if (tranport) {
      await prisma.userVehcile.create({
        data: {
          userId,
          vehicleId: tranport.id,
        },
      });
    }

    revalidateTag(`${userId}-vehicles`);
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

export const deleteUserVehicle = async (id: string, userId: string) => {
  try {
    await prisma.userVehcile.delete({
      where: {
        id,
      },
    });

    revalidateTag(`${userId}-transports`);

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

export const readEstimatorMessages = async (
  senderId: string,
  receiverId: string
) => {
  try {
    // read all unread messages
    await prisma.message.updateMany({
      where: {
        senderId,
        receiverId,
        isRead: false,
      },
      data: {
        isRead: true,
      },
    });

    // revalidateTag(`${senderId}-messages`);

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

export const viewedUploadEstimate = async (id: string) => {
  try {
    const item = await prisma.uploadEstimate.update({
      where: {
        id,
      },
      data: {
        viewed: true,
      },
    });
    revalidateTag("uploaded-estimates");
    revalidateTag(`${item.mechanicId}-uploaded-estimates`);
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

export const selectTimeSlot = async (data: {
  estimateId: string;
  slotId: string;
}) => {
  try {
    const response = await prisma.$transaction(async (db) => {
      await db.timeSlot.updateMany({
        where: {
          estimateId: data.estimateId,
        },
        data: {
          status: "rejected",
        },
      });

      const slot = await db.timeSlot.update({
        where: {
          id: data.slotId,
        },
        data: {
          status: "accepted",
        },
      });

      return {
        success: true,
        slot: slot,
      };
    });

    if (response.success) {
      revalidateTag(`${response.slot.mechanicId}-time-slots`);

      const estimate = (await prisma.estimate.findUnique({
        where: {
          id: response.slot.estimateId!,
        },
        include: {
          mechanic: true,
        },
      })) as EstimateWithMechanic;

      // let url = `${process.env.BASE_URL!}/mechanic/`;
      let url = `${process.env.BASE_URL!}/${estimate.mechanic.role}/`;
      if (estimate.estimateRequestId) {
        url += `estimate-requests/${estimate.estimateRequestId}`;
      } else if (estimate.uploadEstimateId) {
        url += `estimates-uploaded/${estimate.uploadEstimateId}`;
      } else {
        url += `direct-estimates/${estimate.id}`;
      }

      const slot = `${format(response.slot.startTime, "MM/dd/yy")} ${format(
        response.slot.startTime,
        "h:mm a"
      )} ${format(response.slot.endTime, "h:mm a")}`;

      if (process.env.NODE_ENV !== "development") {
        sendEstimateTimeSlotSelected(estimate.mechanic.email, slot, url);
      }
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

export const deleteAccount = async (userId: string) => {
  try {
    const result = await prisma.$transaction(async (db) => {
      // deleting  mechanic estimates requests and upload estimate requestes
      await db.timeSlot.deleteMany({
        where: {
          mechanicId: userId,
        },
      });

      await db.paymentIntent.deleteMany({
        where: {
          userId,
        },
      });

      const estimates = await db.estimate.findMany({
        where: {
          mechanicId: userId,
        },
        include: {
          sections: true,
          user: true,
        },
      });

      for (const estimate of estimates) {
        // delete sections of estimate
        for (const section of estimate.sections) {
          // delete part items of section
          await db.partItem.deleteMany({
            where: {
              sectionId: section.id,
            },
          });

          // delete section itself
          await db.section.delete({
            where: {
              id: section.id,
            },
          });
        }

        // delete transaction of estimate
        await db.transaction.deleteMany({
          where: {
            estimateId: estimate.id,
          },
        });

        // delete userEstimate
        if (estimate.user) {
          await db.userEstimate.delete({
            where: {
              estimateId: estimate.id,
            },
          });
        }

        // delete estimate itself
        await db.estimate.delete({
          where: {
            id: estimate.id,
          },
        });
      }

      await db.message.deleteMany({
        where: {
          OR: [{ senderId: userId }, { receiverId: userId }],
        },
      });

      await db.uploadEstimate.deleteMany({
        where: {
          mechanicId: userId,
        },
      });

      await db.answerQuery.deleteMany({
        where: {
          mechanicId: userId,
        },
      });

      const queries = await db.query.findMany({
        where: {
          mechanicId: userId,
        },
        include: {
          estimateRequests: true,
        },
      });

      for (const query of queries) {
        for (const estimateRequest of query.estimateRequests) {
          await db.estimateRequestAnswer.deleteMany({
            where: {
              estimateRequestId: estimateRequest.id,
            },
          });

          await db.mechanicEstimate.deleteMany({
            where: {
              estimateRequestId: estimateRequest.id,
            },
          });

          await db.estimateRequest.delete({
            where: {
              id: estimateRequest.id,
            },
          });
        }

        await db.query.delete({
          where: {
            id: query.id,
          },
        });
      }

      await db.mechanicEstimate.deleteMany({
        where: {
          mechanicId: userId,
        },
      });

      // delete record from TimeSlot table ✔️
      // delete record from PaymentIntent table ✔️
      // delete record from UserEstimate table ✔️
      // delete record from PartItem table ✔️
      // delete record from Section table ✔️
      // delete record from Estimate table ✔️
      // delete record from Message table ✔️
      // delete record from MechanicEstimate table ✔️
      // delete record from AnswerQuery table ✔️
      // delete record from UploadEstimate table ✔️
      // delete record from EstimateRequestAnswer table ✔️
      // delete record from EstimateRequest table ✔️
      // delete record from Query table ✔️

      await db.userVehcile.deleteMany({
        where: {
          userId: userId,
        },
      });

      await db.mechanicService.deleteMany({
        where: {
          userId: userId,
        },
      });

      await db.mechanicServiceArea.deleteMany({
        where: {
          userId: userId,
        },
      });

      const mechanicMakes = await db.mechanicMake.findMany({
        where: {
          userId: userId,
        },
      });

      for (const mechanicMake of mechanicMakes) {
        await db.mechanicMakeCategory.deleteMany({
          where: {
            mechanicMakeId: mechanicMake.id,
          },
        });

        await db.mechanicMake.delete({
          where: {
            id: mechanicMake.id,
          },
        });
      }

      // delete record from UserVehcile table ✔️
      // delete record from MechanicService table ✔️
      // delete record from MechanicMakeCategory table ✔️
      // delete record from MechanicMake table ✔️
      // delete record from MechanicServiceArea table ✔️

      await db.appsToShare.deleteMany({
        where: {
          mechanicId: userId,
        },
      });

      await db.workingSchedule.deleteMany({
        where: {
          mechanicId: userId,
        },
      });

      await db.feedback.deleteMany({
        where: {
          userId: userId,
        },
      });

      await db.transaction.deleteMany({
        where: {
          userId: userId,
        },
      });

      await db.wallet.deleteMany({
        where: {
          userId: userId,
        },
      });

      await db.stripe.deleteMany({
        where: {
          userId: userId,
        },
      });

      await db.estimator.deleteMany({
        where: {
          mechanicId: userId,
        },
      });

      await db.mechanic.deleteMany({
        where: {
          userId: userId,
        },
      });

      await db.account.deleteMany({
        where: {
          userId: userId,
        },
      });

      await db.session.deleteMany({
        where: {
          userId: userId,
        },
      });

      await db.user.delete({
        where: {
          id: userId,
        },
      });

      // delete record from AppsToShare table ✔️
      // delete record from WorkingSchedule table ✔️
      // delete record from Feedback table ✔️
      // delete record from Transaction table ✔️
      // delete record from Wallet table ✔️
      // delete record from stripes table ✔️
      // delete record from estimator table ✔️
      // delete record from mechanics table ✔️
      // delete record from Account table ✔️
      // delete record from Session table ✔️
      // delete record from users table

      // ✔️
      return true;
    });

    return {
      success: result,
    };
  } catch (error: any) {
    return {
      success: false,
      message: error.message,
    };
  }
};

export const rentalCarRequest = async (data: {
  rentalCarId: string;
  insuranceImage: string;
}) => {
  const session = await getSession();
  if (!session?.user.id) {
    return {
      success: false,
      message: "Not authenticated",
    };
  }

  try {
    if (session.user.role !== "user") {
      return {
        success: false,
        message: "You are not allowed to request a rental car.",
      };
    }

    const rentalCar = await prisma.rentalCar.findUnique({
      where: {
        id: data.rentalCarId,
      },
    });

    if (!rentalCar) {
      return {
        success: false,
        message: "Rental car not found.",
      };
    }

    if (rentalCar.status !== "available") {
      return {
        success: false,
        message: "Rental car is already booked.",
      };
    }

    if (!rentalCar.active) {
      return {
        success: false,
        message: "Rental car is not available now.",
      };
    }

    const rentalCarRequest = await prisma.rentalCarRequest.create({
      data: {
        userId: session.user.id,
        rentalCarId: data.rentalCarId,
        insuranceImage: data.insuranceImage,
      },
    });

    const admins = await prisma.user.findMany({
      where: {
        role: "admin",
      },
      select: {
        email: true,
      },
    });

    const link = `${process.env.BASE_URL}/admin/rental-requests/${rentalCarRequest.id}`;

    for (const admin of admins) {
      sendNewCarRentalRequest(admin.email, link);
    }

    revalidateTag("rental-cars-requests");
    revalidateTag(`${session.user.id}-rental-cars-requests`);

    return {
      success: true,
      message: "Your rental car request has been submitted successfully.",
    };
  } catch (error: any) {
    return {
      success: false,
      message: error.message,
    };
  }
};
