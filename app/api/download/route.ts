import { GetObjectCommand } from "@aws-sdk/client-s3";
import { NextRequest } from "next/server";

import { r2 } from "@/lib/r2";

export async function POST(request: NextRequest) {
  const { key, type } = await request.json();
  // const key = request.nextUrl.searchParams.get("key") as string;
  // const type = request.nextUrl.searchParams.get("type") as string;

  try {
    const file = await r2.send(
      new GetObjectCommand({
        Bucket: process.env.R2_BUCKET_NAME,
        Key: key,
      })
    );

    if (!file) {
      throw new Error("file not found.");
    }

    return new Response(file.Body?.transformToWebStream(), {
      headers: {
        "Content-Type": type,
      },
    });
  } catch (err) {
    console.log("error", err);
  }
}
