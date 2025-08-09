import { cn } from "@/lib/utils";
import ServiceCard from "./service-card";

export default function OnSiteServices({ services }: { services: number }) {
  return (
    //
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 justify-center md:gap-5 my-10">
      {services != 0 && (
        <ServiceCard image="on-site-services" text="Onsite Services" />
      )}

      {/* <ServiceCard image="get-estimate" text="get an estimate" /> */}
      <ServiceCard
        image="upload-estimate"
        // text="Upload Dealership Estimate"
        text="Upload Estimate"
        className={cn(
          "sm:col-span-2 border border-theme-blue",
          services == 0 ? "sm:col-span-full sm:justify-self-center" : ""
        )}
        uploadEstimate={true}
        isOnly={services == 0}
        // description="We only work customers who expects Quality service & Straight forward pricing, no gimmicks"
      />
    </div>
  );
}
