import Image from "next/image";

export default function Banner() {
  return (
    <div
      className="relative bg-cover bg-center h-full lg:h-[450px] mb-10 max-w-7xl mx-auto"
      style={{ backgroundImage: "url(/images/banner-bg.png)" }}
    >
      <div className="absolute inset-0 bg-white opacity-60"></div>
      <div className="relative z-10 h-full">
        <div className="flex flex-col lg:flex-row items-center py-10">
          <div className="w-full lg:w-[60%] px-3 lg:px-0">
            <div className="relative w-full h-40 sm:h-48 md:h-64 lg:h-96 rounded-md border-theme-blue border lg:ml-10">
              <Image
                src="/images/banner.png"
                alt="Banner Image"
                priority={true}
                fill={true}
                className="rounded-md"
              />
            </div>
          </div>
          <div className="w-full lg:w-[40%]">
            <div className="relative">
              <div className="relative lg:absolute w-full h-40 sm:h-48 md:h-64 lg:h-96 z-20 right-24 top-[2rem] lg:right-24 lg:-top-[9rem]">
                <Image
                  src="/images/mechanic-1.png"
                  alt="Mechanic"
                  priority={true}
                  fill={true}
                  className="object-contain"
                />
              </div>
              <div className="absolute w-full h-40 sm:h-48 md:h-64 lg:h-96 z-10 left-0 top-[2rem] lg:left-28 lg:-top-[9rem]">
                <Image
                  src="/images/mechanic-2.png"
                  alt="Mechanic"
                  priority={true}
                  fill={true}
                  className="object-contain"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
