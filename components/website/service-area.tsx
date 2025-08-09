import Heading from "./heading";
import Image from "next/image";

export default function ServiceArea() {
  return (
    <section className="mt-10 md:mt-20 mb-20">
      <Heading title="We are a startup from Bensalem, PA. Please support us as we grow." />

      <div className="relative w-full h-32 md:h-56 lg:h-80 mt-5 md:mt-12">
        <Image
          src="/images/HQusmapwithmarking.jpg"
          alt="Service Area"
          priority={true}
          fill={true}
          className=" object-contain"
        />
      </div>

      <div className="max-w-2xl mx-auto mt-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <AreaCard title="NE philadelphia" />
          <AreaCard title="Lower Bucks County" />
        </div>
      </div>
    </section>
  );
}

function AreaCard({ title }: { title: string }) {
  return (
    <div className="flex items-center gap-3 bg-[#FAFAFA] py-3.5 px-4 rounded hover:shadow-lg hover:bg-transparent hover:scale-105">
      <svg
        width="35"
        height="25"
        viewBox="0 0 43 35"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M41.3161 17.8911C41.3161 26.6949 32.5361 34.0728 21.377 34.0728C10.2179 34.0728 1.43792 26.6949 1.43792 17.8911C1.43792 9.0873 10.2179 1.7094 21.377 1.7094C32.5361 1.7094 41.3161 9.0873 41.3161 17.8911Z"
          fill="#1E69B8"
          stroke="#DFDEDE"
          strokeWidth="1.49497"
        />
        <path
          d="M11.5957 22.0287C11.5957 22.0287 13.6575 22.0287 16.4065 27.9998C16.4065 27.9998 24.0475 12.3606 30.839 9.2334"
          stroke="white"
          strokeWidth="1.2814"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <p className="text-theme-gray">{title}</p>
    </div>
  );
}
