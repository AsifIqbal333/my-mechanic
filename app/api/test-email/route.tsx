import { NextResponse } from "next/server";
import { NextRequest } from "next/server";
import chalk from "chalk";
import prisma from "@/lib/prisma";
import { sendEmail } from "@/lib/nodemailer";
import { EstimateRequest } from "@/emails/EstimateRequest";
import { User } from "@/prisma/client";
import { EstimateRequestWithRelation } from "@/types";

export async function GET(request: NextRequest) {
  const estimateRequest: EstimateRequestWithRelation =
    await prisma.estimateRequest.findFirst({
      include: {
        // mechanic: true,
        query: true,
        vehicle: true,
        service: true,
        estimateRequestAnswers: {
          include: {
            question: true,
          },
        },
      },
    });
  const user = (await prisma.user.findFirst({})) as User;

  try {
    await sendEmail(
      {
        emailTo: user.email,
        subject: "Estimate Request",
      },
      <EstimateRequest
        name={user.name as string}
        type="mechanic"
        estimateRequest={estimateRequest}
      />
    );

    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message });
  }
}
