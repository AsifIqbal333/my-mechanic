import { Button } from "../ui/button";

export default function Help() {
  return (
    <div
      className="relative bg-cover bg-center h-[421px] mb-10 mt-20"
      style={{ backgroundImage: "url(/images/help-bg.png)" }}
    >
      <div className="absolute inset-0 bg-gradient-to-b from-[#162b4c] to-theme-blue opacity-60"></div>
      <div className="relative z-10 flex items-center justify-center h-full text-white">
        <div className="flex flex-col items-center gap-3 px-2">
          <h3 className="text-xl md:text-3xl font-medium pb-5">
            How we can help you?
          </h3>
          <p>Our service team is available 7 days a week:</p>
          <div className="flex flex-col md:flex-row gap-3 md:gap-6">
            <p>Monday - Friday 6 AM to 5 PM PST</p>
            <p>Saturday - Sunday 7 AM - 4 PM PST</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-6">
            <p>1-1111-111-11111</p>
            <p>hi@yourmechanic.com</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-6">
            <Button variant={"white"} className="capitalize">
              Read FAQs
            </Button>
            <Button variant={"theme-blue"} className="capitalize">
              Get a Quote
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
