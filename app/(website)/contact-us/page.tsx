import { ContactForm } from "@/components/forms/contact-form";

export default function ContactUs() {
  return (
    <>
      <section className="max-w-7xl mx-auto px-8 2xl:px-0 pt-3 pb-5">
        <div className="flex flex-col items-center py-12 border-b border-gray-400 max-w-5xl mx-auto">
          <h3 className="text-xl md:text-5xl text-theme-blue font-semibold md:leading-normal">
            Contact Us
          </h3>
          <p className="text-theme-black text-sm font-normal pt-3">
            We’d love to hear from you. Please fill out this form.
          </p>
        </div>

        {/* contact form */}
        <div className="max-w-4xl mx-auto  px-4 py-12">
          <ContactForm />
        </div>
      </section>
    </>
  );
}
