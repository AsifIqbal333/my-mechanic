"use client";

import { SidebarDesktop } from "./sidebar-desktop";
import { SidebarProps, SidebarItems } from "@/types";
import { SidebarMobile } from "./sidebar-mobile";
import Navar from "./navbar";
import { useSession } from "next-auth/react";
import { isOwnerMechanic, ownerByEmail } from "@/lib/utils";

export function Sidebar({ sidebarProps }: { sidebarProps: SidebarProps }) {
  const session = useSession();
  let sidebarItems: any = [];
  // @ts-ignore
  const isMechanicOwner = isOwnerMechanic(session?.data?.user?.id!);
  // @ts-ignore
  const isPageOwner = ownerByEmail(session?.data?.user?.email!);

  const adminSidebar: SidebarItems = {
    links: [
      // { label: "Dashboard", href: "/mechanic/dashboard", icon: "dashboard" },
      {
        label:
          sidebarProps.estimateRequests === 0
            ? "Estimate Requests"
            : `Estimate Requests (${sidebarProps.estimateRequests})`,
        href: "/admin/estimate-requests",
        icon: "81463665",
      },
      {
        label:
          sidebarProps.uploadEstimate === 0
            ? "Uploaded Estimates"
            : `Uploaded Estimates (${sidebarProps.uploadEstimate})`,
        href: "/admin/estimates-uploaded",
        icon: "my-calendar",
      },
      {
        label: "Rental Requests",
        href: "/admin/rental-requests",
        icon: "rental",
      },
      {
        label: "Rental Cars",
        href: "/admin/rental-cars",
        icon: "car",
      },
      {
        label: "Service Area",
        href: "/admin/service-area",
        icon: "535239",
      },
      {
        label: "Vehicles",
        href: "/admin/vehicles",
        icon: "car",
      },
      {
        label: "Makes",
        href: "/admin/makes",
        icon: "makes",
      },
      {
        label: "Services",
        href: "/admin/services",
        icon: "services",
      },
      {
        label: "Mechanics",
        href: "/admin/users/mechanics",
        icon: "2681546",
      },
      {
        label: "Customers",
        href: "/admin/users/customers",
        icon: "customers",
      },
      {
        label: "Settings",
        href: "/admin/settings",
        icon: "624826",
      },
      {
        label: "Pages",
        href: "/admin/pages",
        icon: "24566322452",
      },
      {
        label:
          sidebarProps.contactMessage === 0
            ? "Contact Us Queries"
            : `Contact Us Queries (${sidebarProps.contactMessage})`,
        href: "/admin/contact-us-queries",
        icon: "queries",
      },
      {
        label:
          sidebarProps.unreadChat === 0
            ? "Feedbacks"
            : `Feedbacks (${sidebarProps.unreadChat})`,
        href: "/admin/feedbacks",
        icon: "feedback",
      },
      { label: "My Account", href: "/admin/my-account", icon: "my-account" },
      {
        label: "A1Shades",
        href: "/admin/a1shades",
        icon: "car",
      },
    ],
  };

  const mechanicSidebar: SidebarItems = {
    links: [
      // { label: "Dashboard", href: "/mechanic/dashboard", icon: "dashboard" },
      ...(sidebarProps.isMobileMechanic
        ? []
        : [
            {
              label:
                sidebarProps.estimateRequests === 0
                  ? "Estimate Requests"
                  : `Estimate Requests (${sidebarProps.estimateRequests})`,
              href: "/mechanic/estimate-requests",
              icon: "81463665",
            },
            {
              label:
                sidebarProps.uploadEstimate === 0
                  ? "Uploaded Estimates"
                  : `Uploaded Estimates (${sidebarProps.uploadEstimate})`,
              href: "/mechanic/estimates-uploaded",
              icon: "my-calendar",
            },
          ]),
      {
        label: "Direct Estimate",
        href: "/mechanic/direct-estimates",
        icon: "send",
      },
      // {
      //   label: "Rental Requests",
      //   href: "/mechanic/rental-requests",
      //   icon: "rental",
      // },
      // {
      //   label: "Estimator",
      //   href: "/mechanic/estimator",
      //   icon: "customers",
      // },
      ...(!sidebarProps.isMobileMechanic && sidebarProps.canHaveEstimator
        ? [
            {
              label: "Estimator",
              href: "/mechanic/estimator",
              icon: "customers",
            },
          ]
        : []),
      ...(sidebarProps.isMobileMechanic
        ? []
        : [
            {
              label: "Service Area",
              href: "/mechanic/service-area",
              icon: "535239",
            },
            {
              label: "Brands",
              href: "/mechanic/brands",
              icon: "makes",
            },
            {
              label: "Services",
              href: "/mechanic/services",
              icon: "services",
            },
          ]),
      ...(isMechanicOwner
        ? [
            {
              label: "Hourly Rate",
              href: "/mechanic/hourly-rate",
              icon: "hourly-rate",
            },
            {
              label: "Availability Schedule",
              href: "/mechanic/availability-schedule",
              icon: "clock",
            },
          ]
        : [
            {
              label: "Wallet",
              href: "/mechanic/wallet",
              icon: "wallet",
            },
            {
              label: "Hourly Rate",
              href: "/mechanic/hourly-rate",
              icon: "hourly-rate",
            },
            {
              label: "Availability Schedule",
              href: "/mechanic/availability-schedule",
              icon: "clock",
            },
          ]),

      {
        label: "Calendar",
        href: "/mechanic/calendar",
        icon: "calendar",
      },
      {
        label: "Feedback",
        href: "/mechanic/feedback",
        icon: "queries",
      },
      { label: "My Account", href: "/mechanic/my-account", icon: "my-account" },
    ],
  };

  const estimatorSidebar: SidebarItems = {
    links: [
      // { label: "Dashboard", href: "/estimator/dashboard", icon: "dashboard" },
      // {
      //   label:
      //     sidebarProps.estimateRequests === 0
      //       ? "Estimate Requests"
      //       : `Estimate Requests (${sidebarProps.estimateRequests})`,
      //   href: "/estimator/estimate-requests",
      //   icon: "81463665",
      // },
      // {
      //   label:
      //     sidebarProps.uploadEstimate === 0
      //       ? "Uploaded Estimates"
      //       : `Uploaded Estimates (${sidebarProps.uploadEstimate})`,
      //   href: "/estimator/estimates-uploaded",
      //   icon: "my-calendar",
      // },
      {
        label:
          sidebarProps.unreadChat === 0
            ? "Chat"
            : `Chat (${sidebarProps.unreadChat})`,
        href: "/estimator/chat",
        icon: "582668842",
      },
      {
        label: "My Account",
        href: "/estimator/my-account",
        icon: "my-account",
      },
    ],
  };

  const customerSidebar: SidebarItems = {
    links: [
      // { label: "Dashboard", href: "/dashboard", icon: "dashboard" },
      {
        label: "Estimate Requests",
        href: "/user/estimate-requests",
        icon: "81463665",
      },
      {
        label: "Uploaded Estimates",
        href: "/user/estimates-uploaded",
        icon: "my-calendar",
      },
      {
        label: "Rental Cars",
        href: "/user/rental-cars",
        icon: "car",
      },
      {
        label: "Vehicles",
        href: "/user/vehicles",
        icon: "car",
      },
      {
        label: "Referrals",
        href: "/user/referrals",
        icon: "refer",
      },
      {
        label: "Wallet",
        href: "/user/wallet",
        icon: "wallet",
      },
      {
        label:
          sidebarProps.unreadChat === 0
            ? "Chat"
            : `Chat (${sidebarProps.unreadChat})`,
        href: "/user/chat",
        icon: "582668842",
      },
      { label: "My Account", href: "/user/my-account", icon: "my-account" },
    ],
  };

  const garageSidebar: SidebarItems = {
    links: [
      // { label: "Dashboard", href: "/garage/dashboard", icon: "dashboard" },
      ...(isPageOwner
        ? [
            {
              label: "Basic Info",
              href: "/garage/basic-info",
              icon: "garage",
            },
            {
              label: "Privacy Policy",
              href: "/garage/privacy-policy",
              icon: "24566322452",
            },
            {
              label: "Wait List",
              href: "/garage/wait-list",
              icon: "customers",
            },
          ]
        : [
            {
              label:
                sidebarProps.appointmentRequests === 0
                  ? "Appointment Requests"
                  : `Appointment Requests (${sidebarProps.appointmentRequests})`,
              href: "/garage/appointment-requests",
              icon: "car-repair",
            },
            {
              label: "Direct Estimate",
              href: "/garage/direct-estimates",
              icon: "send",
            },
            {
              label: "My Garage",
              href: "/garage/my-garage",
              icon: "garage",
            },
            {
              label: "Brands",
              href: "/garage/brands",
              icon: "makes",
            },
            {
              label: "Services",
              href: "/garage/services",
              icon: "services",
            },
            {
              label: "Wallet",
              href: "/garage/wallet",
              icon: "wallet",
            },
            {
              label: "Availability Schedule",
              href: "/garage/availability-schedule",
              icon: "clock",
            },

            {
              label: "Calendar",
              href: "/garage/calendar",
              icon: "calendar",
            },
          ]),

      { label: "My Account", href: "/garage/my-account", icon: "my-account" },
    ],
  };

  // @ts-ignore
  if (session.data?.user?.role === "mechanic") {
    sidebarItems = mechanicSidebar;
    // @ts-ignore
  } else if (session.data?.user?.role === "estimator") {
    sidebarItems = estimatorSidebar;
    // @ts-ignore
  } else if (session.data?.user?.role === "admin") {
    sidebarItems = adminSidebar;
    // @ts-ignore
  } else if (session.data?.user?.role === "garage") {
    sidebarItems = garageSidebar;
  } else {
    sidebarItems = customerSidebar;
  }

  return (
    <>
      <div className="md:hidden">
        <SidebarMobile sidebarItems={sidebarItems} />
      </div>

      <div className="hidden md:block">
        <SidebarDesktop sidebarItems={sidebarItems} />
        <Navar />
      </div>
    </>
  );
}
