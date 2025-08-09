import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session?.user.id) {
    return NextResponse.json({
      success: false,
      message: "Not authenticated",
    });
  }

  const user = session.user;

  const referralLink = `${process.env.BASE_URL!}/?refer=${user.referralCode!}`;

  const vcard = `
BEGIN:VCARD
VERSION:3.0
FN:${user.name}
TEL:${user.phone}
EMAIL:${user.email}
URL:${referralLink}
END:VCARD
  `.trim();

  const headers = new Headers();
  headers.set("Content-Type", "text/vcard; charset=utf-8");
  headers.set("Content-Disposition", `attachment; filename="${user.name}.vcf"`);

  return new NextResponse(vcard, { status: 200, headers });
}
