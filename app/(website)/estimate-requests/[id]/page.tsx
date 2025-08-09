import React from "react";
import prisma from "@/lib/prisma";
import { notFound } from "next/navigation";
import AdditionalInfo from "@/components/website/additional-info";
import { getSettingByKey } from "@/lib/fetchers";

export default async function Page({
  params,
  searchParams,
}: {
  params: {
    id: string;
  };
  searchParams: { query: "question" | "custom" };
}) {
  //   const query = searchParams.query;
  const query = await prisma.answerQuery.findUnique({
    where: {
      id: params.id,
    },
    include: {
      estimateRequestAnswer: {
        include: {
          question: {
            include: {
              options: true,
            },
          },
        },
      },
    },
  });

  if (!query) {
    notFound();
  }

  const copyEmail = await getSettingByKey("copy-email");

  return (
    <section className="max-w-7xl mx-auto px-8 2xl:px-0 pt-3 pb-5">
      <div className="flex flex-col items-center pt-5 pb-8 max-w-5xl mx-auto border-b border-gray-400">
        <h3 className="text-xl md:text-3xl text-theme-blue font-semibold md:leading-normal">
          Provide Additional Information
        </h3>
        <p className="text-theme-black text-sm font-normal pt-3">
          {query.query}
        </p>
      </div>

      <AdditionalInfo
        query={query}
        emails={copyEmail ? copyEmail.value : ""}
        searchParams={searchParams.query}
      />
    </section>
  );
}
