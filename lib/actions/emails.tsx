"use server";

import { ChatMessage } from "@/emails/ChatMessage";
import { ContactUsMessage } from "@/emails/ContactUsMessage";
import { EstimateCreated } from "@/emails/EstimateCreated";
import { EstimateMessage } from "@/emails/EstimateMessage";
import { EstimateRequestQuery } from "@/emails/EstimateRequestQuery";
import { EstimateRequestQueryAnswered } from "@/emails/EstimateRequestQueryAnswered";
import { EstimateStatusChange } from "@/emails/EstimateStatusChange";
import { sendEmail } from "@/lib/nodemailer";
import prisma from "@/lib/prisma";
import { capitalize, ownerEmails } from "../utils";
import { EstimateTimeSlotSelected } from "@/emails/EstimateTimeSlotSelected";
import { RentalCarRequest } from "@/emails/RentalCarRequest";
import { AppointmentRequest } from "@/emails/AppointmentRequest";

export const sendContactUsEmailToAdmin = async (
  id: string,
  type: "contact" | "feedback"
) => {
  let urlType = "/admin/contact-us-queries/";
  let subject = "New Contact Message Query";

  if (type === "feedback") {
    urlType = "/admin/feedbacks/";
    subject = "New Feedback Received";
  }
  if (process.env.NODE_ENV !== "development") {
    ownerEmails().forEach(async (email) => {
      sendEmail(
        {
          emailTo: email,
          subject: subject,
        },
        <ContactUsMessage
          viewQueryUrl={process.env.BASE_URL! + urlType + id}
          type={type}
        />
      );
    });
  }
};

export const sendEstimateRequestMessage = async (
  sender: string,
  receiverId: string,
  type: string,
  requestId: string
) => {
  const user = await prisma.user.findFirst({
    where: {
      id: receiverId,
    },
    select: {
      email: true,
      name: true,
    },
  });
  await sendEmail(
    {
      emailTo: user?.email!,
      subject: "New Estimate Request Message",
    },
    <EstimateMessage
      name={user?.name!}
      role={sender}
      viewMessageUrl={
        process.env.BASE_URL! +
        `/${
          sender === "mechanic" ? "estimator" : "mechanic"
        }/${type}/${requestId}`
      }
    />
  );
};

export const sendMessageNotification = async (
  sender: string,
  receiverId: string
) => {
  let viewMessageUrl = "";
  if (sender === "estimator") {
    viewMessageUrl = process.env.BASE_URL! + `/user/chat`;
  } else {
    viewMessageUrl = process.env.BASE_URL! + `/estimator/chat/${receiverId}`;
  }

  const user = await prisma.user.findFirst({
    where: {
      id: receiverId,
    },
    select: {
      email: true,
      name: true,
    },
  });
  await sendEmail(
    {
      emailTo: user?.email!,
      subject: "New Message",
    },
    <ChatMessage name={user?.name!} viewMessageUrl={viewMessageUrl} />
  );
};

export const sendProvideAdditionalInfoEmail = async (
  sendTo: string,
  query: string,
  link: string,
  createdAt: string
) => {
  await sendEmail(
    {
      emailTo: sendTo,
      subject: "Provide Additional Information",
    },
    <EstimateRequestQuery
      companyName={process.env.COMPANY_NAME!}
      query={query}
      link={link}
      createdAt={createdAt}
    />
  );
};

export const sendAdditionalInfoProvidedEmail = async (
  sendTo: string,
  link: string
) => {
  await sendEmail(
    {
      emailTo: sendTo,
      subject: "Additional Information Provided",
    },
    <EstimateRequestQueryAnswered link={link} />
  );
};

export const sendEstimateCreatedEmail = async (
  sendTo: string,
  link: string,
  status: string,
  type: "customer" | "direct"
) => {
  await sendEmail(
    {
      emailTo: sendTo,
      subject: `Estimate ${capitalize(status)}`,
    },
    <EstimateCreated link={link} status={status} type={type} />
  );
};

export const sendEstimateStatusChangeEmail = async (
  sendTo: string,
  status: "accepted" | "rejected" | "paid" | "viewed",
  link: string
) => {
  await sendEmail(
    {
      emailTo: sendTo,
      subject:
        status === "viewed" ? "Estimate Viewed" : "Estimate Status Changed",
    },
    <EstimateStatusChange status={status} link={link} />
  );
};

export const sendEstimateTimeSlotSelected = async (
  sendTo: string,
  slot: string,
  link: string
) => {
  await sendEmail(
    {
      emailTo: sendTo,
      subject: "Time Slot Selected",
    },
    <EstimateTimeSlotSelected slot={slot} link={link} />
  );
};

export const sendNewCarRentalRequest = async (sendTo: string, link: string) => {
  await sendEmail(
    {
      emailTo: sendTo,
      subject: "New Car Rental Request",
    },
    <RentalCarRequest link={link} />
  );
};

export const sendNewAppoinmentRequest = async (
  sendTo: string,
  link: string
) => {
  await sendEmail(
    {
      emailTo: sendTo,
      subject: "New Appoinment Request",
    },
    <AppointmentRequest link={link} />
  );
};
