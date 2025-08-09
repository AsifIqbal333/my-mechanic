import SaveMechanicContact from "@/components/save-mechanic-contact";
import SaveReferral from "@/components/save-refer";
import { Button } from "@/components/ui/button";
import Banner from "@/components/website/banner";
import Footer from "@/components/website/footer";
import Header from "@/components/website/header";
import Help from "@/components/website/help";
import Makes from "@/components/website/makes";
import OnSiteServices from "@/components/website/onsite-services";
import ServiceArea from "@/components/website/service-area";
import ServiceCard from "@/components/website/service-card";
import Services from "@/components/website/services";
import {
  fetchMakes,
  fetchServices,
  fetchServicesCount,
  getSettingByKey,
} from "@/lib/fetchers";
import { arrangeServices } from "@/lib/utils";
import Link from "next/link";
import prisma from "@/lib/prisma";
import Heading from "@/components/website/heading";
import DemoVideo from "@/components/website/demo-video";

export const dynamic = "force-dynamic";

export default async function Home({
  searchParams,
}: {
  searchParams?: { refer: string };
}) {
  const makes = await fetchMakes(true);
  const services = await fetchServices("estimate-service", true);
  const onSiteServices = await fetchServicesCount("on-site-service", true);

  const demoVideo = await getSettingByKey("demo-video");

  // create wallets for users without wallet
  const users = await prisma.user.findMany({
    where: {
      role: {
        in: ["users", "mechanic"],
      },
      wallet: null,
    },
  });
  const walletData = users.map((user) => {
    return {
      userId: user.id,
      balance: "0",
    };
  });

  // save users wallet data
  await prisma.wallet.createMany({
    data: walletData,
  });

  return (
    <>
      {/* check if query search params has refer parameters then save it to session storage */}
      {searchParams && searchParams.refer && (
        <SaveReferral referral={searchParams.refer} />
      )}

      {/* header */}
      <Header />

      {/* main content */}
      <main className="">
        {/* <Banner /> */}

        <div className="max-w-7xl mx-auto mt-5 px-3 lg:px-0">
          {/* technician qualifications */}
          <div className="text-center">
            <Link href="/qualifications">
              <Button variant="theme-blue">
                Click here for technician’s qualifications
              </Button>
            </Link>
          </div>

          {/* on site service pages */}
          <OnSiteServices services={onSiteServices} />

          <SaveMechanicContact className="md:mt-16 mb-0" theme="white" />

          {/* makes */}
          <Makes title="Select your MAKE" makes={makes} />

          {/* Services */}
          {services.length > 1 && (
            <Services
              title="Select your preferred Service"
              // services={arrangeServices(services)}
              services={services}
            />
          )}

          {/* demo video */}
          {demoVideo && <DemoVideo videoUrl={demoVideo.value} />}

          <SaveMechanicContact className="md:mt-16 mb-0" />

          <section className="mt-5 md:mt-10 mb-10 max-w-lg mx-auto">
            <div className="text-center space-y-1">
              <h2 className="text-lg lg:text-xl text-red-600 font-medium">
                Live in Lower Bucks or NE Phily?
              </h2>
              <h3 className="text-base lg:text-lg">
                Potential Customer or Experienced Technician?
              </h3>
              <p className="">
                Join our private group -- help shape{" "}
                <span className="font-semibold">Mymechanic.com</span>
              </p>
            </div>
            <div className="flex items-center justify-center gap-5 mt-4 md:mt-8">
              <Link href="/team?tab=car-owner">
                <Button
                  variant="outline"
                  size="sm"
                  className="bg-indigo-700 text-white"
                >
                  Customers
                </Button>
              </Link>
              <Link href="/team?tab=mechanic">
                <Button variant="theme-blue" size="sm">
                  Technicians
                </Button>
              </Link>
            </div>
          </section>

          {/* <Help /> */}

          <ServiceArea />
        </div>
      </main>

      {/* footer */}
      <Footer />
    </>
  );
}
