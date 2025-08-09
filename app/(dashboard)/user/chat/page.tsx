import Section from "@/components/website/section";
import React from "react";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import ChatModuleUser from "@/components/dashboard/chat-module-user";
import { getChatMessages } from "@/lib/fetchers";

export const revalidate = 60;

export default async function Chat() {
  const session = await getSession();
  if (!session?.user) {
    redirect("/login");
  }

  const estimator = await prisma.user.findFirst({
    where: {
      role: "estimator",
    },
    select: {
      id: true,
    },
  });

  // read all unread messages
  await prisma.message.updateMany({
    where: {
      receiverId: session.user.id,
      isRead: false,
    },
    data: {
      isRead: true,
    },
  });

  const messages = await getChatMessages(session.user.id);

  const chatProps = {
    userId: session.user.id,
    senderId: session.user.id,
    receiverId: estimator?.id!,
    name: session.user.name,
    messages,
    sender: "user",
  };
  return (
    <Section className="mt-3 !pr-5">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl text-theme-blue mb-5">Chat</h2>
      </div>

      {estimator ? (
        <ChatModuleUser {...chatProps} />
      ) : (
        <p className="text-center text-lg text-theme-gray-500">
          No active support member available. Please check back later.
        </p>
      )}
    </Section>
  );
}
