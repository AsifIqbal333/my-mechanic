import SaveMechanicContact from "@/components/save-mechanic-contact";
import Banner from "@/components/website/banner";
import Section from "@/components/website/section";
import Image from "next/image";

const normalCertificates = [
  "Lexus_senior_technician_public.jpg",
  "Associate.JPG",
  "Master_technician.JPG",
  "L1.JPG",
  "GPA_public.jpg",
  "Deanlist1.JPG",
  "deanslist2.JPG",
  "AC_public.jpg",
  "Emmission_inspector_public.jpg",
  "lexus_service_technician.JPG",
];

export default function AboutUs() {
  return (
    <div className="w-full h-full">
      <section className="w-full h-full">
        <Banner />
      </section>

      <Section>
        <SaveMechanicContact />
        <h3 className="text-lg md:text-2xl capitalize mt-8 mb-5">
          technician’s qualifications
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-5">
          {normalCertificates.map((cert, index) => (
            <div key={index} className="relative w-full h-60 md:h-72">
              <Image
                src={`/certifications/${cert}`}
                alt={cert}
                priority={true}
                fill={true}
                className="rounded-md object-contain md:object-fill"
              />
            </div>
          ))}
        </div>
        <SaveMechanicContact className="mt-10" />
      </Section>
    </div>
  );
}
