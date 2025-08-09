"use client";
import React, { useState } from "react";

interface PageProps {
  links: any;
  initialLinks: any;
  tab?: string;
}

const menus = [
  {
    key: "all",
    value: "All",
  },
  {
    key: "mechanic",
    value: "Mechanic",
  },
  {
    key: "car-owner",
    value: "Car Owner",
  },
];
export default function TeamPage({ links, initialLinks, tab }: PageProps) {
  const [type] = useState(() => {
    if (tab && menus.find((item) => item.key === tab)) {
      return tab;
    }

    return "all";
  });

  if (type === "mechanic") {
    return <Mechanic links={links} initialLinks={initialLinks} />;
  } else if (type === "car-owner") {
    return <CarOwner links={links} initialLinks={initialLinks} />;
  } else {
    return <All links={links} initialLinks={initialLinks} />;
  }
}

function All({ links, initialLinks }: PageProps) {
  return (
    <section className="max-w-4xl mx-auto px-4 pt-0 md:pt-8 pb-8">
      <div className="mb-6">
        <h1 className="text-lg md:text-2xl font-semibold mb-4">
          Mechanics & Automotive Technicians — Let’s Build Something Real
        </h1>
        <p className="text-sm mb-2">
          I want to build <strong>mymechanic.com</strong> into something that
          helps mechanics and technicians earn what they <em>deserve</em> — by
          cutting out middlemen like dealerships and corporate chains.
        </p>
        <p className="text-sm">
          Let’s connect, test different setups, and actually do something about
          it.
        </p>
      </div>

      <div className="border-t border-b border-gray-200 py-8">
        <div className="flex items-center mb-4">
          <span className="text-gray-500 mr-2">🔧</span>
          <h2 className="text-lg md:text-2xl font-semibold">
            For Mechanics & Technicians
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="border border-gray-200 rounded">
            <div className="bg-gray-100 px-4 py-2 font-medium">
              Local (Lower Bucks / NE Philly)
            </div>
            <ShowLinks
              links={links.mechanicLocal}
              initialLinks={initialLinks}
            />
          </div>

          <div className="border border-gray-200 rounded">
            <div className="bg-gray-100 px-4 py-2 font-medium">
              Nationwide (U.S.)
            </div>

            <ShowLinks
              links={links.mechanicNational}
              initialLinks={initialLinks}
            />
          </div>
        </div>
      </div>

      <div className="border-b border-gray-200 py-8">
        <div className="flex items-center mb-4">
          <span className="text-gray-500 mr-2">🚗</span>
          <h2 className="text-lg md:text-2xl font-semibold">For Car Owners</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="border border-gray-200 rounded">
            <div className="bg-gray-100 px-4 py-2 font-medium">
              Local (Testing & Direct Access)
            </div>
            <ShowLinks
              links={links.carOwnerLocal}
              initialLinks={initialLinks}
            />
          </div>

          <div className="border border-gray-200 rounded">
            <div className="bg-gray-100 px-4 py-2 font-medium">
              Nationwide (Coming Soon)
            </div>
            <ShowLinks
              links={links.carOwnerNational}
              initialLinks={initialLinks}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

function Mechanic({ links, initialLinks }: PageProps) {
  return (
    <section className="max-w-4xl mx-auto px-4 pt-0 md:pt-8 pb-8">
      <div className="mb-6">
        <div className="flex items-center mb-4">
          <span className="text-gray-500 mr-2">🧰</span>
          <h1 className="text-lg md:text-2xl font-semibold">
            For Master Certified Technicians
          </h1>
        </div>
        <p className="text-sm mb-2">
          Let’s get together, talk honestly, and figure out how to shape
          MyMechanic.com into a platform that actually works — for us.
        </p>
        <p className="text-sm mb-2">
          This isn’t about side gigs. It’s about connecting with car owners who
          have high expectations, are willing to pay dealership prices, but want
          something better: a direct, transparent relationship with someone who
          knows what they’re doing.
        </p>
        <p className="text-sm">
          Let’s explore and figure out a real path to partial retirement for
          senior master technicians — ideally by 45 — with more control, more
          income, and less burnout than the dealership grind ever allowed.
        </p>
      </div>

      <div className="border-t border-b border-gray-200 pt-5 pb-8">
        <div className="flex items-center mb-4">
          <span className="text-gray-500 mr-2">🔧</span>
          <h2 className="text-lg md:text-2xl font-semibold">
            For Master Certified Technicians
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="border border-gray-200 rounded">
            <div className="bg-gray-100 px-4 py-2 font-medium">
              Local (Lower Bucks / NE Philly)
            </div>
            <ShowLinks
              links={links.mechanicLocal}
              initialLinks={initialLinks}
            />
          </div>

          <div className="border border-gray-200 rounded">
            <div className="bg-gray-100 px-4 py-2 font-medium">
              Nationwide (U.S.)
            </div>

            <ShowLinks
              links={links.mechanicNational}
              initialLinks={initialLinks}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

function CarOwner({ links, initialLinks }: PageProps) {
  return (
    <section className="max-w-4xl mx-auto px-4 pt-0 md:pt-8 pb-8">
      <div className="mb-6">
        <h1 className="text-lg md:text-2xl font-semibold mb-4">
          Let’s Discuss & Structure MyMechanic.com into something real
        </h1>
        <p className="text-sm font-semibold mb-2">
          Top-tier service from the same experts who used to work behind the
          dealership curtain — but were pressured to chase sales goals instead
          of just doing what was needed to maintain your vehicle
        </p>
        <p className="text-sm mb-2">
          Let’s pay these Master-certified technicians the same amount, directly
          — and in return, they’ll do only what’s necessary.
        </p>
        <p className="text-sm">
          This group exists so we can talk openly, test things out, and shape
          how this really works for us— together.
        </p>
      </div>

      <div className="border-b border-gray-200 pt-5 pb-8">
        <div className="flex items-center mb-4">
          <span className="text-gray-500 mr-2">🚗</span>
          <h2 className="text-lg md:text-2xl font-semibold">For Car Owners</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="border border-gray-200 rounded">
            <div className="bg-gray-100 px-4 py-2 font-medium">
              Local (Testing & Direct Access)
            </div>
            <ShowLinks
              links={links.carOwnerLocal}
              initialLinks={initialLinks}
            />
          </div>

          <div className="border border-gray-200 rounded">
            <div className="bg-gray-100 px-4 py-2 font-medium">
              Nationwide (Coming Soon)
            </div>
            <ShowLinks
              links={links.carOwnerNational}
              initialLinks={initialLinks}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

function ShowLinks({ links, initialLinks }: { links: any; initialLinks: any }) {
  return (
    <div className="p-4 flex flex-col gap-3">
      {links.map((item: any) => {
        const link = initialLinks[item.key];

        return (
          link && (
            <a
              href={link.replace(/\s/g, "")}
              className="text-blue-600 hover:text-blue-800"
              key={item.key}
              target="_blank"
              rel="noopener noreferrer"
            >
              {item.value}
            </a>
          )
        );
      })}
    </div>
  );
}
