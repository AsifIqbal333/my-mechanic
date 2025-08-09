import { RegisterForm } from "@/components/forms/register";
import Heading from "@/components/website/heading";
import Section from "@/components/website/section";
import React from "react";

export default function page() {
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
        <Heading title="Sign Up" className="lg:text-2xl" />
        <RegisterForm />
      </div>
    </Section>
  );
}
