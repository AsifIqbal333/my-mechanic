"use server";

import prisma from "@/lib/prisma";
import { revalidateTag } from "next/cache";
import { slugify } from "../utils";
import {
  JoiningLinks,
  QuestionData,
  QuestionOption,
  ShadeSizePrice,
  ShareSizeData,
  TransportDBData,
} from "@/types";
import { hash } from "bcrypt";
import { MechanicMake, User } from "@/prisma/client";
import { now } from "next-auth/client/_utils";
import { getCategories, getGenerationCodes } from "../fetchers";

export const upsertMake = async (data: {
  id?: string;
  name?: string;
  logo?: string;
  active?: boolean;
}) => {
  try {
    const make = await prisma.make.upsert({
      where: {
        id: data.id,
      },
      update: data,
      create: {
        name: data.name!,
        logo: data.logo!,
        active: data.active!,
      },
    });

    revalidateTag(`makes`);

    return {
      success: true,
      id: make.id,
    };
  } catch (error: any) {
    return {
      success: false,
      message: error.message,
    };
  }
};

export const deleteMake = async (id: string) => {
  try {
    await prisma.make.delete({
      where: {
        id,
      },
    });

    revalidateTag(`makes`);

    return {
      success: true,
      message: "Make deleted successfully.",
    };
  } catch (error: any) {
    return {
      success: false,
      message: error.message,
    };
  }
};

export const upsertService = async (data: {
  id?: string;
  name?: string;
  logo?: string;
  type?: string;
  active?: boolean;
}) => {
  try {
    const service = await prisma.service.upsert({
      where: {
        id: data.id,
      },
      update: {
        ...data,
        slug: slugify(data.name!),
      },
      create: {
        name: data.name!,
        slug: slugify(data.name!),
        type: data.type!,
        logo: data.logo!,
        active: data.active!,
      },
    });

    revalidateTag(`services`);

    return {
      success: true,
      id: service.id,
      message: "Status changed!",
    };
  } catch (error: any) {
    return {
      success: false,
      message: error.message,
    };
  }
};

export const deleteService = async (id: string) => {
  try {
    const questions = await prisma.question.findMany({
      where: {
        serviceId: id,
      },
      select: {
        id: true,
        serviceId: true,
      },
    });

    questions.forEach(async (question) => {
      await prisma.option.deleteMany({
        where: {
          questionId: question.id,
        },
      });
      await prisma.question.delete({
        where: {
          id: question.id,
        },
      });
    });

    await prisma.service.delete({
      where: {
        id,
      },
    });

    revalidateTag(`services`);

    return {
      success: true,
      message: "Service deleted successfully.",
    };
  } catch (error: any) {
    return {
      success: false,
      message: error.message,
    };
  }
};

export const createServiceLabourTime = async (data: {
  serviceId: string;
  minHrs: string;
  maxHrs: string;
}) => {
  try {
    const codes = await getGenerationCodes();

    const labourTimeData: {
      serviceId: string;
      generationCode: string;
      minHrs: string;
      maxHrs: string;
    }[] = [];

    for (const code of codes) {
      labourTimeData.push({
        serviceId: data.serviceId,
        generationCode: code!,
        minHrs: data.minHrs,
        maxHrs: data.maxHrs,
      });
    }

    await prisma.laborTime.createMany({
      data: labourTimeData,
    });

    revalidateTag(`${data.serviceId}-labor-time`);

    return {
      success: true,
      message: "Labour time saved!",
    };
  } catch (error: any) {
    return {
      success: false,
      message: error.message,
    };
  }
};

export const updateServiceLabourTime = async (data: {
  id?: string;
  minHrs: string;
  maxHrs: string;
}) => {
  try {
    const labourTime = await prisma.laborTime.update({
      where: {
        id: data.id,
      },
      data: {
        minHrs: data.minHrs,
        maxHrs: data.maxHrs,
      },
    });

    revalidateTag(`${labourTime.serviceId}-labor-time`);

    return {
      success: true,
      id: labourTime.id,
      message: "Labour time updated!",
    };
  } catch (error: any) {
    return {
      success: false,
      message: error.message,
    };
  }
};

export const upsertServiceQuestions = async (data: QuestionData) => {
  try {
    // get latest question
    const latestQuestion = await prisma.question.findMany({
      where: {
        serviceId: data.serviceId,
      },
      orderBy: {
        createdAt: "desc",
      },
      take: 1,
    });
    const latestQuestionOrderId =
      latestQuestion && latestQuestion.length > 0
        ? latestQuestion[0].order!
        : 0;

    const questionData = {
      serviceId: data.serviceId,
      heading: data.heading!,
      description: data.description!,
      answerType: data.answerType!,
      text: data.text!,
      examples: JSON.stringify(data.examples!),
      type: data.type !== "" ? data.type : "independent",
      dependent: data.dependent!,
      dependentValues: JSON.stringify(data.dependentValues!),
      dependentType: data.dependentType!,
      required: data.required,
      active: data.active,
      label: data.label,
      placeholder: data.placeholder,
      allowFile: data.allowFile,
    };

    const question = await prisma.question.upsert({
      where: {
        id: data.questionId,
      },
      update: questionData,
      create: {
        ...questionData,
        order: latestQuestionOrderId + 1,
      },
    });

    // get latest question option order id
    const latestOption = await prisma.option.findMany({
      where: {
        questionId: question.id,
      },
      orderBy: {
        createdAt: "desc",
      },
      take: 1,
    });

    // get latest question option order id in question table
    let latestOptionOrderId =
      latestOption && latestOption.length > 0 ? latestOption[0].order! : 0;

    // adding options to database
    data.options.forEach(async (option: QuestionOption) => {
      const optionData = {
        questionId: question.id,
        label: option.label!,
        value: option.value!,
        explanation: option.explanation!,
        allowFile: option.allowFile ?? false,
      };

      await prisma.option.upsert({
        where: {
          id: option.id,
        },
        update: optionData,
        create: {
          ...optionData,
          order: latestOptionOrderId + 1,
        },
      });

      latestOptionOrderId += 1;
    });

    revalidateTag(`services`);
    revalidateTag(`${data.serviceId}-questions`);

    return {
      success: true,
      id: question.id,
    };
  } catch (error: any) {
    return {
      success: false,
      message: error.message,
    };
  }
};

export const deleteServiceQuestion = async (
  questionId: string,
  serviceId: string
) => {
  try {
    await prisma.option.deleteMany({
      where: {
        questionId: questionId,
      },
    });

    await prisma.question.delete({
      where: {
        id: questionId,
      },
    });

    revalidateTag(`${serviceId}-questions`);

    return {
      success: true,
      message: "Question deleted successfully.",
    };
  } catch (error: any) {
    return {
      success: false,
      message: error.message,
    };
  }
};

export const upsertServiceArea = async (
  serviceAreaId: string,
  zipCode: string
) => {
  try {
    await prisma.serviceArea.upsert({
      where: { id: serviceAreaId },
      create: {
        zipCode,
        active: true,
      },
      update: {
        zipCode,
      },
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

export const deleteServiceArea = async (id: string) => {
  try {
    await prisma.mechanicServiceArea.deleteMany({
      where: { serviceAreaId: id },
    });
    await prisma.serviceArea.delete({
      where: { id },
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

export const upsertMechanicMake = async (
  userId: string,
  makeId: string,
  mechanicMakeId: string | undefined
) => {
  try {
    if (!mechanicMakeId) {
      const mechanicMake = await prisma.mechanicMake.create({
        data: {
          userId,
          makeId,
        },
      });

      const categories = await getCategories();
      const mechanicMakeCategories: {
        mechanicMakeId: string;
        category: string;
      }[] = [];

      categories.forEach((category) => {
        mechanicMakeCategories.push({
          mechanicMakeId: mechanicMake.id,
          category,
        });
      });

      await prisma.mechanicMakeCategory.createMany({
        data: mechanicMakeCategories,
      });
    } else {
      const mechanicMake = await prisma.mechanicMake.findUnique({
        where: { id: mechanicMakeId },
        select: {
          status: true,
        },
      });

      await prisma.mechanicMake.update({
        where: { id: mechanicMakeId },
        data: {
          status: mechanicMake ? !mechanicMake.status : false,
        },
      });
    }

    revalidateTag(`${userId}-makes`);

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

export const upsertMechanicMakeCategory = async (
  mechanicMakeId: string,
  category: string,
  type: "add" | "delete"
) => {
  try {
    const mechanicMake = (await prisma.mechanicMake.findUnique({
      where: {
        id: mechanicMakeId,
      },
    })) as MechanicMake;

    if (type === "add") {
      await prisma.mechanicMakeCategory.create({
        data: {
          mechanicMakeId,
          category,
        },
      });
    } else {
      await prisma.mechanicMakeCategory.deleteMany({
        where: {
          mechanicMakeId,
          category,
        },
      });
    }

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
  userId: string,
  serviceId: string,
  type: "add" | "delete"
) => {
  try {
    if (type === "add") {
      await prisma.mechanicService.create({
        data: {
          userId,
          serviceId,
        },
      });
    } else {
      await prisma.mechanicService.deleteMany({
        where: {
          userId,
          serviceId,
        },
      });
    }

    revalidateTag(`${userId}-services`);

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

export const createMechanic = async (data: {
  name: string;
  username: string;
  email: string;
  password: string;
  canOnsiteServices: boolean;
  canHaveEstimator: boolean;
  isMobileMechanic: boolean;
}) => {
  const hashedPassword = await hash(data.password as string, 10);

  try {
    const result = await prisma.$transaction(async (db) => {
      const user = await db.user.create({
        data: {
          role: "mechanic",
          name: data.name,
          username: data.username,
          email: data.email,
          password: hashedPassword,
          mechanic: {
            create: {
              isOnsiteServices: data.canOnsiteServices,
              isHaveEstimator: data.canHaveEstimator,
              isMobileMechanic: data.isMobileMechanic,
            },
          },
        },
      });
      revalidateTag(`users`);
      revalidateTag(`${user.email}`);

      const wallet = await db.wallet.create({
        data: {
          userId: user.id,
          balance: "100",
        },
      });

      revalidateTag(`${user.id}-wallet`);
      revalidateTag(`${user.id}-mechanic`);

      await db.transaction.create({
        data: {
          userId: user.id,
          amount: "100",
          type: "signup-bonus-1month",
          availableAt: new Date(),
          creditedAt: new Date(),
        },
      });
      revalidateTag(`${user.id}-transactions`);
    });

    return {
      success: true,
    };
  } catch (error: any) {
    return {
      success: false,
      message:
        error.code === "P2002"
          ? "Email or username is already taken"
          : error.message,
    };
  }
};

export const updateMechanic = async (data: {
  name: string;
  username: string;
  email: string;
  canOnsiteServices: boolean;
  canHaveEstimator: boolean;
  isMobileMechanic: boolean;
  password?: string;
}) => {
  const hashedPassword = data.password
    ? await hash(data.password as string, 10)
    : "";

  try {
    const user = await prisma.user.update({
      where: { email: data.email },
      data: {
        name: data.name,
        username: data.username,
        email: data.email,
        ...(data.password && {
          password: hashedPassword,
        }),
      },
    });
    await prisma.mechanic.update({
      where: { userId: user.id },
      data: {
        isOnsiteServices: data.canOnsiteServices,
        isHaveEstimator: data.canHaveEstimator,
        isMobileMechanic: data.isMobileMechanic,
      },
    });
    revalidateTag(`users`);
    revalidateTag(`${user.email}`);
    revalidateTag(`${user.id}-mechanic`);

    return {
      success: true,
    };
  } catch (error: any) {
    return {
      success: false,
      message:
        error.code === "P2002"
          ? "Email or username is already taken"
          : error.message,
    };
  }
};

export const upsertSetting = async (key: string, value: string) => {
  try {
    await prisma.setting.upsert({
      where: { key },
      create: {
        key,
        value,
      },
      update: {
        value,
      },
    });

    revalidateTag(`${key}-settings`);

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

export const viewedContactMessage = async (id: string) => {
  try {
    await prisma.contactMessage.update({
      where: {
        id,
      },
      data: {
        isRead: true,
      },
    });
    revalidateTag("contact-messages");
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

export const viewedFeedback = async (id: string) => {
  try {
    await prisma.feedback.update({
      where: {
        id,
      },
      data: {
        isRead: true,
      },
    });
    revalidateTag("feedbacks");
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

export const addNewVehicle = async (
  data: TransportDBData,
  serviceLabourTimes: any
) => {
  try {
    const vehicle = await prisma.vehicle.create({
      data,
    });

    revalidateTag(`vehicles`);

    const labourTimeData: {
      serviceId: string;
      generationCode: string;
      minHrs: string;
      maxHrs: string;
    }[] = [];

    const services: [string, { minHrs: string; maxHrs: string }][] =
      Object.entries(serviceLabourTimes);

    for (const service of services) {
      labourTimeData.push({
        serviceId: service[0],
        generationCode: vehicle.generationCode!,
        minHrs: String(service[1].minHrs),
        maxHrs: String(service[1].maxHrs),
      });
    }

    await prisma.laborTime.createMany({
      data: labourTimeData,
    });

    for (const service of services) {
      revalidateTag(`${service[0]}-labor-time`);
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

export const upsertJoiningLinks = async (links: JoiningLinks) => {
  try {
    for (const [key, value] of Object.entries(links)) {
      await prisma.setting.upsert({
        where: { key },
        create: {
          key,
          value: value ? value.replace(/\s/g, "") : "",
        },
        update: {
          value: value ? value.replace(/\s/g, "") : "",
        },
      });

      revalidateTag(`${key}-settings`);
    }
    // Object.entries(links).map(async ([key, value]) => {

    // });

    return { success: true };
  } catch (error: any) {
    return {
      success: false,
      message: error.message,
    };
  }
};

export const upsertRentalCar = async (data: {
  id: string | undefined;
  title: string;
  price: string;
  image: string;
  class: string;
  seats: string;
  active: boolean;
}) => {
  const rentalCarData = {
    title: data.title,
    price: data.price,
    image: data.image,
    class: data.class,
    seats: data.seats,
    active: data.active,
  };

  try {
    const rentalCarCount = await prisma.rentalCar.count({
      where: { id: data.id },
    });

    if (rentalCarCount > 0) {
      await prisma.rentalCar.update({
        where: { id: data.id },
        data: rentalCarData,
      });
    } else {
      await prisma.rentalCar.create({
        data: rentalCarData,
      });
    }

    revalidateTag(`rental-cars`);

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

export const updateRentalCarRequestStatus = async (data: {
  rentalCarRequestId: string;
  status: string;
}) => {
  try {
    const rentalCarRequest = await prisma.rentalCarRequest.update({
      where: {
        id: data.rentalCarRequestId,
      },
      data: {
        status: data.status,
      },
    });

    revalidateTag("rental-cars-requests");
    revalidateTag(`${rentalCarRequest.userId}-rental-cars-requests`);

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

export const truncateShadeSizesDatabase = async () => {
  try {
    await prisma.shadeSize.deleteMany({});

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

export const addShadeSizes = async (data: ShareSizeData[]) => {
  try {
    await prisma.shadeSize.createMany({
      data: data,
    });
    // revalidateTag("shade-sizes");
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

export const updateShadeSizePrices = async (data: ShadeSizePrice) => {
  try {
    for (const shadeSizeitem of data.normalSizes) {
      await prisma.shadeSize.updateMany({
        where: {
          size: shadeSizeitem.size,
        },
        data: {
          sizePrice: shadeSizeitem.sizePrice,
        },
      });
    }

    for (const shadeSizeitem of data.dSeriesSizes) {
      await prisma.shadeSize.updateMany({
        where: {
          dSeriesSize: shadeSizeitem.size,
        },
        data: {
          dSeriesPrice: shadeSizeitem.sizePrice,
        },
      });
    }

    for (const shadeSizeitem of data.cSeriesSizes) {
      await prisma.shadeSize.updateMany({
        where: {
          cSeriesSize: shadeSizeitem.size,
        },
        data: {
          cSeriesPrice: shadeSizeitem.sizePrice,
        },
      });
    }

    revalidateTag("shade-sizes");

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
