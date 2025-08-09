import BackLink from "@/components/back-link";
import Section from "@/components/website/section";
import React from "react";
import { getSession } from "@/lib/auth";
import { notFound, redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import ChatModuleUser from "@/components/dashboard/chat-module-user";

export const revalidate = 60;

export default async function Page({
  params,
}: {
  params: {
    id: string;
  };
}) {
  const session = await getSession();
  if (!session?.user) {
    redirect("/login");
  }

  const user = await prisma.user.findUnique({
    where: {
      id: params.id,
    },
    select: {
      name: true,
    },
  });

  if (!user) {
    notFound();
  }

  const messages = await prisma.message.findMany({
    where: {
      OR: [
        {
          senderId: params.id,
          receiverId: session.user.id,
        },
        { senderId: session.user.id, receiverId: params.id },
      ],
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  const chatProps = {
    userId: session.user.id,
    senderId: session.user.id,
    receiverId: params.id,
    name: session.user.name,
    messages,
    sender: "estimator",
  };

  return (
    <Section className="mt-3">
      <div className="flex flex-wrap gap-2 items-center justify-between mb-5">
        <h2 className="text-2xl text-theme-blue mb-2">{user.name}</h2>
        <BackLink link="/estimator/chat" />
      </div>

      <ChatModuleUser {...chatProps} />
    </Section>
  );
}
