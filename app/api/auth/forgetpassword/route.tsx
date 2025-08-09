import { ResetPassword } from "@/emails/ResetPassword";
import { sendEmail } from "@/lib/nodemailer";
import prisma from "@/lib/prisma";
import { customAlphabet } from "nanoid";

export async function POST(request: Request) {
  let message = "We can't find a user with that email address.";
  const nanoid = customAlphabet(
    "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz",
    50
  );

  try {
    const { email } = await request.json();

    const user = await prisma.user.findUnique({
      where: {
        email,
      },
    });

    if (user) {
      // check if user has requested pasword reset request 2 mints before
      const alreadyToken = await prisma.verificationToken.findFirst({
        where: {
          identifier: email,
          createdAt: {
            gte: new Date(Date.now() - 2 * (60 * 1000)),
          },
        },
      });

      // user has not requested password reset request before 2 minutes
      if (!alreadyToken) {
        const token = nanoid();
        await prisma.verificationToken.create({
          data: {
            identifier: email,
            token: token,
            expires: new Date(Date.now() + 1 * (60 * 60 * 1000)),
          },
        });
        const resetPasswordLink = `${process.env.NEXTAUTH_URL}/reset-password?email=${email}&token=${token}`;

        await sendEmail(
          {
            emailTo: user.email,
            subject: "Reset Password Notification",
          },
          <ResetPassword
            name={user.name as string}
            companyName={process.env.COMPANY_NAME}
            resetPasswordLink={resetPasswordLink}
          />
        );

        return Response.json(
          {
            success: true,
            message: "We have emailed your password reset link.",
          },
          { status: 200 }
        );
      } else {
        // user has already requested password reset request before 2 minutes
        message = "Please wait before retrying.";
      }
    }

    return Response.json(
      {
        success: false,
        message,
      },
      { status: 200 }
    );
  } catch (error: any) {
    return Response.json(
      {
        success: false,
        message: error.code === "P2002" ? message : error.message,
      },
      { status: 500 }
    );
  }
}
