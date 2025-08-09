import Image from "next/image";

const Logo = () => {
  return (
    <div className="relative w-28 h-16 sm:w-24 sm:h-16 lg:w-32 lg:h-20">
      <Image
        src="/images/websitelogo.png"
        alt="My Mechanic"
        priority={true}
        fill={true}
        className="object-contain"
      />
    </div>
  );
};

export default Logo;
