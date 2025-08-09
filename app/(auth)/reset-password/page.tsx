import { ResetPasswordForm } from "@/components/forms/reset-password";
import Heading from "@/components/website/heading";
import Section from "@/components/website/section";
import React, { Suspense } from "react";

export default function ResetPassword() {
  return (
    <Section className="mt-3 flex flex-col md:flex-row gap-5 items-center justify-center bg-theme-gray-lightest rounded">
      <div className="hidden md:block md:w-half">
        <div
          className="relative bg-cover bg-center h-[450px] opacity-30 rounded"
          style={{ backgroundImage: "url(/images/register.png)" }}
        >
          {/* <div className="absolute inset-0 bg-gradient-to-b from-[#162b4c] to-theme-blue opacity-60"></div> */}
        </div>
      </div>
      <div className="w-full md:w-half p-5 md:px-8 lg:px-24">
        <Suspense>
          <Heading title="Reset Your Password" className="lg:text-2xl" />
          <ResetPasswordForm />
        </Suspense>
      </div>
    </Section>
  );
}
