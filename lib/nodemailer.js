import { render } from "@react-email/render";
import nodemailer from "nodemailer";

export async function sendEmail(payload, template) {
  const emailHtml = render(template, {
    pretty: true,
  });

  try {
    const transporter = nodemailer.createTransport({
      host: process.env.MAIL_HOST,
      port: Number(process.env.MAIL_PORT),
      auth: {
        user: process.env.MAIL_USERNAME,
        pass: process.env.MAIL_PASSWORD,
      },
    });

    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: payload.emailTo,
      subject: payload.subject,
      html: emailHtml,
    };

    await transporter.sendMail(mailOptions);

    return {
      success: true,
      message: "",
    };
  } catch (error) {
    console.error(error);
    return {
      success: false,
      message: error,
    };
  }
}
