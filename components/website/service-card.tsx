"use client";

import { cn } from "@/lib/utils";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function ServiceCard({
  image,
  text,
  description,
  className,
  uploadEstimate,
  isOnly,
}: {
  image: string;
  text: string;
  description?: string;
  className?: string;
  uploadEstimate?: boolean;
  isOnly?: boolean;
}) {
  const router = useRouter();

  if (uploadEstimate) {
    return (
      <div
        onClick={() => router.push(`/${image}`)}
        className={cn("p-5 rounded shadow relative cursor-pointer", className)}
      >
        <div className="flex flex-col md:flex-row items-center gap-5">
          <div className="space-y-1">
            <h5 className="font-semibold text-sm md:text-lg">
              Got a dealership estimate for major repairs ($500+)?
            </h5>
            <p className="font-medium text-sm md:text-base">
              We’ll beat it -- and only senior auto technicians touch your
              vehicle.
            </p>
            <p
              className="text-sm md:text-base"
              onClick={(e) => e.stopPropagation()}
            >
              <Link className="text-theme-blue" href="/qualifications">
                👉 Click here
              </Link>{" "}
              to view certifications of a senior tech in your area.
            </p>
          </div>
          <div>
            <div className="flex flex-col items-center justify-center">
              <svg
                // width="150"
                // height="32"
                viewBox="0 0 166 45"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="w-12 md:w-32"
              >
                <mask id="path-1-inside-1_1_413" fill="white">
                  <path d="M2.33198 50.6291C-0.0594306 49.2483 -0.0594218 47.0096 2.33199 45.6288L78.7581 1.50056C81.1495 0.119758 85.0268 0.119764 87.4182 1.50057L163.869 45.6436C166.261 47.0244 166.261 49.2631 163.869 50.6439L87.4433 94.7721C85.0518 96.1529 81.1746 96.1529 78.7832 94.7721L2.33198 50.6291Z" />
                </mask>
                <path
                  d="M2.33198 50.6291C-1.4629 48.4379 -1.46289 44.8853 2.332 42.6942L76.2169 0.0332539C80.0118 -2.1579 86.1645 -2.15789 89.9594 0.0332773L84.877 2.96786C83.889 2.39742 82.2873 2.39742 81.2993 2.96785L4.8732 47.0961C2.48179 48.4768 1.34405 50.0586 2.33198 50.6291ZM168.199 48.1438L83.1132 97.2723L168.199 48.1438ZM83.1132 97.2723L-1.99805 48.1289L83.1132 97.2723ZM76.2169 0.0332539C80.0118 -2.1579 86.1645 -2.15789 89.9594 0.0332773L163.869 42.709C167.664 44.9002 167.664 48.4528 163.869 50.6439C164.857 50.0735 163.72 48.4917 161.328 47.1109L84.877 2.96786C83.889 2.39742 82.2873 2.39742 81.2993 2.96785L76.2169 0.0332539Z"
                  fill="#1E69B8"
                  mask="url(#path-1-inside-1_1_413)"
                />
              </svg>
              <Image
                src={`/images/${image}.png`}
                width={100}
                height={100}
                className="w-8 md:w-16 object-contain"
                alt="Image"
              />
              <svg
                // width="150"
                // height="32"
                viewBox="0 0 166 45"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="rotate-180 w-12 md:w-32"
              >
                <mask id="path-1-inside-1_1_413" fill="white">
                  <path d="M2.33198 50.6291C-0.0594306 49.2483 -0.0594218 47.0096 2.33199 45.6288L78.7581 1.50056C81.1495 0.119758 85.0268 0.119764 87.4182 1.50057L163.869 45.6436C166.261 47.0244 166.261 49.2631 163.869 50.6439L87.4433 94.7721C85.0518 96.1529 81.1746 96.1529 78.7832 94.7721L2.33198 50.6291Z" />
                </mask>
                <path
                  d="M2.33198 50.6291C-1.4629 48.4379 -1.46289 44.8853 2.332 42.6942L76.2169 0.0332539C80.0118 -2.1579 86.1645 -2.15789 89.9594 0.0332773L84.877 2.96786C83.889 2.39742 82.2873 2.39742 81.2993 2.96785L4.8732 47.0961C2.48179 48.4768 1.34405 50.0586 2.33198 50.6291ZM168.199 48.1438L83.1132 97.2723L168.199 48.1438ZM83.1132 97.2723L-1.99805 48.1289L83.1132 97.2723ZM76.2169 0.0332539C80.0118 -2.1579 86.1645 -2.15789 89.9594 0.0332773L163.869 42.709C167.664 44.9002 167.664 48.4528 163.869 50.6439C164.857 50.0735 163.72 48.4917 161.328 47.1109L84.877 2.96786C83.889 2.39742 82.2873 2.39742 81.2993 2.96785L76.2169 0.0332539Z"
                  fill="#1E69B8"
                  mask="url(#path-1-inside-1_1_413)"
                />
              </svg>
            </div>

            <p className="text-center mt-3 text-sm md:text-lg">{text}</p>
            {description && (
              <p className="text-center text-xs text-theme-gray mt-3">
                {description}
              </p>
            )}
          </div>
        </div>
        {/* left-[50%] */}
        {/* right-[45%] md:right-[26%] */}
        <div
          className={cn(
            "absolute bottom-0 border-t-2 border-theme-blue w-5",
            isOnly ? "left-[50%]" : "right-[45%] md:right-[26%]"
          )}
        ></div>
      </div>
    );
  } else {
    return (
      <Link
        href={`/${image}`}
        className={cn("p-5 rounded shadow relative", className)}
      >
        <div className="flex flex-col items-center justify-center">
          <svg
            // width="150"
            // height="32"
            viewBox="0 0 166 45"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-12 md:w-32"
          >
            <mask id="path-1-inside-1_1_413" fill="white">
              <path d="M2.33198 50.6291C-0.0594306 49.2483 -0.0594218 47.0096 2.33199 45.6288L78.7581 1.50056C81.1495 0.119758 85.0268 0.119764 87.4182 1.50057L163.869 45.6436C166.261 47.0244 166.261 49.2631 163.869 50.6439L87.4433 94.7721C85.0518 96.1529 81.1746 96.1529 78.7832 94.7721L2.33198 50.6291Z" />
            </mask>
            <path
              d="M2.33198 50.6291C-1.4629 48.4379 -1.46289 44.8853 2.332 42.6942L76.2169 0.0332539C80.0118 -2.1579 86.1645 -2.15789 89.9594 0.0332773L84.877 2.96786C83.889 2.39742 82.2873 2.39742 81.2993 2.96785L4.8732 47.0961C2.48179 48.4768 1.34405 50.0586 2.33198 50.6291ZM168.199 48.1438L83.1132 97.2723L168.199 48.1438ZM83.1132 97.2723L-1.99805 48.1289L83.1132 97.2723ZM76.2169 0.0332539C80.0118 -2.1579 86.1645 -2.15789 89.9594 0.0332773L163.869 42.709C167.664 44.9002 167.664 48.4528 163.869 50.6439C164.857 50.0735 163.72 48.4917 161.328 47.1109L84.877 2.96786C83.889 2.39742 82.2873 2.39742 81.2993 2.96785L76.2169 0.0332539Z"
              fill="#1E69B8"
              mask="url(#path-1-inside-1_1_413)"
            />
          </svg>
          <Image
            src={`/images/${image}.png`}
            width={100}
            height={100}
            className="w-8 md:w-16 object-contain"
            alt="Image"
          />
          <svg
            // width="150"
            // height="32"
            viewBox="0 0 166 45"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="rotate-180 w-12 md:w-32"
          >
            <mask id="path-1-inside-1_1_413" fill="white">
              <path d="M2.33198 50.6291C-0.0594306 49.2483 -0.0594218 47.0096 2.33199 45.6288L78.7581 1.50056C81.1495 0.119758 85.0268 0.119764 87.4182 1.50057L163.869 45.6436C166.261 47.0244 166.261 49.2631 163.869 50.6439L87.4433 94.7721C85.0518 96.1529 81.1746 96.1529 78.7832 94.7721L2.33198 50.6291Z" />
            </mask>
            <path
              d="M2.33198 50.6291C-1.4629 48.4379 -1.46289 44.8853 2.332 42.6942L76.2169 0.0332539C80.0118 -2.1579 86.1645 -2.15789 89.9594 0.0332773L84.877 2.96786C83.889 2.39742 82.2873 2.39742 81.2993 2.96785L4.8732 47.0961C2.48179 48.4768 1.34405 50.0586 2.33198 50.6291ZM168.199 48.1438L83.1132 97.2723L168.199 48.1438ZM83.1132 97.2723L-1.99805 48.1289L83.1132 97.2723ZM76.2169 0.0332539C80.0118 -2.1579 86.1645 -2.15789 89.9594 0.0332773L163.869 42.709C167.664 44.9002 167.664 48.4528 163.869 50.6439C164.857 50.0735 163.72 48.4917 161.328 47.1109L84.877 2.96786C83.889 2.39742 82.2873 2.39742 81.2993 2.96785L76.2169 0.0332539Z"
              fill="#1E69B8"
              mask="url(#path-1-inside-1_1_413)"
            />
          </svg>
        </div>

        <p className="text-center mt-3 text-sm md:text-lg">{text}</p>
        {description && (
          <p className="text-center text-xs text-theme-gray mt-3">
            {description}
          </p>
        )}
        {/* <p className="text-xs text-theme-gray mt-3">
          If you want the quality you would expect from the dealership, but with a
          more personal and friendly atmosphere, you have found it.
        </p> */}

        <div className="absolute bottom-0 left-[50%] border-t-2 border-theme-blue w-5"></div>
      </Link>
    );
  }
}
