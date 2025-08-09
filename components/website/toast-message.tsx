"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { toast } from "sonner";

export default function ToastMessage({
  type,
  message,
}: {
  type: "success" | "error";
  message: string;
}) {
  const router = useRouter();

  if (type === "success") {
    toast.success(message);
  } else {
    toast.error(message);
  }

  router.push("/");

  //   useEffect(() => {
  //     if (type === "success") {
  //       toast.success(message);
  //     } else {
  //       toast.error(message);
  //     }

  //     router.push("/");
  //   }, []);

  return <></>;
}
