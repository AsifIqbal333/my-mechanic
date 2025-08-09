import { Sidebar } from "@/components/sidebar";
import { getSession } from "@/lib/auth";
import { notFound, redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { SidebarProps } from "@/types";
import { getMechanic, getEstimatorMechanic } from "@/lib/fetchers";
import StripeConnectAlert from "@/components/dashboard/stripe-connect-alert";
import { getMechanicStripe } from "@/lib/getter";
import { isOwnerMechanic } from "@/lib/utils";
import { getGarageId } from "@/lib/garages";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getSession();

  if (!session?.user) {
    redirect("/login");
  }

  // const stripe = await getMechanicStripe(session.user.id);

  let estimateRequests = 0;
  let uploadEstimate = 0;
  let contactMessage = 0;
  let unreadChat = 0;
  let appointmentRequests = 0;
  let canHaveEstimator = false;
  let isMobileMechanic = true;

  if (session.user.role === "admin") {
    // estimateRequests = await prisma.estimateRequest.count({
    //   where: {
    //     mechanicEstimates: {
    //       some: {
    //         viewed: false,
    //       },
    //     },
    //   },
    // });
    // uploadEstimate = await prisma.uploadEstimate.count({
    //   where: {
    //     viewed: false,
    //     // mechanicUploadEstimates: {
    //     //   some: {
    //     //     mechanicId: session.user.id,
    //     //     viewed: false,
    //     //   },
    //     // },
    //   },
    // });
    contactMessage = await prisma.contactMessage.count({
      where: {
        isRead: false,
      },
    });
    unreadChat = await prisma.feedback.count({
      where: {
        isRead: false,
      },
    });
  } else if (session.user.role === "mechanic") {
    estimateRequests = await prisma.estimateRequest.count({
      where: {
        mechanicEstimates: {
          some: {
            mechanicId: session.user.id,
            viewed: false,
          },
        },
      },
    });
    uploadEstimate = await prisma.uploadEstimate.count({
      where: {
        mechanicId: session.user.id,
        viewed: false,
        // mechanicUploadEstimates: {
        //   some: {
        //     mechanicId: session.user.id,
        //     viewed: false,
        //   },
        // },
      },
    });
    const mechanic = await getMechanic(session.user.id);
    if (mechanic) {
      canHaveEstimator = mechanic.isHaveEstimator;
      isMobileMechanic = mechanic.isMobileMechanic;
    }
  } else if (session.user.role === "estimator") {
    const estimator = await getEstimatorMechanic(session.user.id);
    if (!estimator) {
      notFound();
    }
    estimateRequests = await prisma.estimateRequest.count({
      where: {
        // mechanicId: estimator.mechanicId,
        mechanicEstimates: {
          some: {
            mechanicId: estimator.mechanicId,
            viewed: false,
          },
        },
      },
    });
    uploadEstimate = await prisma.uploadEstimate.count({
      where: {
        mechanicId: estimator.mechanicId,
        viewed: false,
        // mechanicUploadEstimates: {
        //   some: {
        //     mechanicId: estimator.mechanicId,
        //     viewed: false,
        //   },
        // },
      },
    });

    const senders = await prisma.message.findMany({
      where: {
        receiverId: session.user.id,
        isRead: false,
      },
      select: {
        senderId: true,
      },
      distinct: ["senderId"],
    });
    unreadChat = senders.length;
  } else if (session.user.role === "user") {
    unreadChat = await prisma.message.count({
      where: {
        receiverId: session.user.id,
        isRead: false,
      },
    });
  } else if (session.user.role === "garage") {
    const garageId = await getGarageId(session.user.id);
    appointmentRequests = await prisma.appointment.count({
      where: {
        garageId,
        viewed: false,
      },
    });
  }

  const sidebarProps: SidebarProps = {
    estimateRequests,
    uploadEstimate,
    contactMessage,
    unreadChat,
    appointmentRequests,
    canHaveEstimator,
    isMobileMechanic,
  };

  // let isOnboarded = false;

  // if (
  //   session.user.role === "mechanic" &&
  //   !isOwnerMechanic(session.user.id) &&
  //   stripe
  // ) {
  //   isOnboarded = stripe.onBoarding;
  // }

  return (
    <>
      <Sidebar sidebarProps={sidebarProps} />
      <main className="mx-4 md:mx-2 mt-8 md:ml-[300px]">
        {/* {!isOnboarded && <StripeConnectAlert mechanicId={session.user.id} />} */}

        <div className="">{children}</div>
      </main>
    </>
  );
}
