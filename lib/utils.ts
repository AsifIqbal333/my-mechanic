import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { customAlphabet } from "nanoid";
import { EstimateSection, Years } from "@/types";
import { serviceTypes } from "@/data";
import { Service } from "@/prisma/client";
import { createHmac } from "crypto";
import { KeyValue } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// check wether the mechanic is Rohan itself or not. get static user id from user table
export function isOwnerMechanic(mechanicId: string): boolean {
  const ownerMechanicIds = [
    "cm1rs498s000vglek5gkoeerd",
    "cm870ht1t00012gaww3sogxqg",
    "cm0ul7ruz0001kd5tkjzaexhx",
    "cm1rs498s000vglek5gkoeerd",
    "cm1rt2c7i98loglekkcpludz3",
  ];
  return ownerMechanicIds.includes(mechanicId);
}

export function ownerByEmail(email: string) {
  const emails = [
    "withinroute@mailinator.com",
    "kidotracing@mailinator.com",
    "tracewithai@mailinator.com",
    "withinroute@gmail.com",
    "kidstracing@gmail.com",
    "tracewithai@gmail.com",
    "kidotrace@yahoo.com",
    "tracewithAI@YAHOO.COM",
  ];

  return emails.includes(email);
}

export function ownerEmails() {
  return ["rohan9602@yahoo.com", "rohan4724@yahoo.com"];
}

export function estimateFee(): number {
  return 2; // $2 fees for creating estimate
}

export function applicationFee(): number {
  return 10; // minimum $10 fees for viewing customer information
}

export function referralPercentage(): number {
  return 10; // 10% of estimate amount be transfer to customer
}

export function generateSignature(timestamp: string, secret: string) {
  return createHmac("sha256", secret).update(timestamp).digest("hex");
}

export function validateSignature(
  timestamp: string,
  signature: string,
  secret: string
) {
  const expectedSignature = generateSignature(timestamp, secret);
  return signature === expectedSignature;
}

export function redirectPathIfLogin(role: string) {
  if (role == "admin") {
    return "/admin/estimate-requests";
  } else if (role == "mechanic") {
    // return "/mechanic/estimate-requests";
    return "/mechanic/direct-estimates";
  } else if (role == "estimator") {
    return "/estimator/estimate-requests";
  } else if (role == "user") {
    // return "/user/estimate-requests";
    return "/user/referrals?tab=code";
  } else if (role == "garage") {
    // return "/garage/dashboard";
    // return "/garage/appointment-requests";
    return "/garage/my-account";
  } else {
    // return "/user/estimate-requests";
    return "/user/referrals?tab=code";
  }
}

export async function searchVehicleThroughVin(vin: string) {
  // API call to search vehicle using VIN
  const request = await fetch(
    `https://auto.dev/api/vin/${vin}?apikey=${process.env.AUTO_DEV_KEY}`
  );
  const response = await request.json();

  return response;
}

export function randomString(size?: number) {
  const nanoid = customAlphabet(
    "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz",
    size ?? 10
  );

  return nanoid();
}

export async function exploreAddress(searchTerm: string, limit?: number) {
  // API call to search address details through zip or address
  const request = await fetch(
    `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
      searchTerm
    )}&format=json&addressdetails=1&limit=${limit ?? 1}&polygon_svg=1`
  );
  const response = await request.json();

  return response;
}

export async function uploadToR2(file: File, folder: string) {
  const nanoid = customAlphabet(
    "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz",
    10
  );
  const key = `${folder}/${nanoid()}.${file.type.split("/")[1]}`;

  const request = await fetch("/api/r2", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ key }),
  });
  const response = await request.json();

  if (response.success) {
    await fetch(response.url, {
      method: "PUT",
      body: file,
    });

    return {
      success: true,
      link: `${process.env.NEXT_PUBLIC_STORAGE_URL}/${key}`,
    };
  } else {
    return {
      success: false,
      message: response.message,
    };
  }
}

export function fileSize(size: string) {
  const numeric = Number(size);

  if (numeric < 1000) {
    return `${numeric} KB`;
  }
  // if (numeric < 1000 * 1000) {
  //   return `${(numeric / 1024).toFixed(2)} KB`;
  // }
  const sizeInMB = (numeric / 1024).toFixed(2);
  return `${sizeInMB} MB`;
}

export function chunk(arr: any[], size: number) {
  return Array.from({ length: Math.ceil(arr.length / size) }, (v, i) =>
    arr.slice(i * size, i * size + size)
  );
}

export async function arrangeYears(yearsArray: string[]) {
  const range1999: string[] = [];
  const range2009: string[] = [];
  const range2019: string[] = [];
  const range2029: string[] = [];

  // Iterate through the years array and sort them into their respective ranges
  yearsArray.forEach((year) => {
    if (Number(year) >= 1990 && Number(year) <= 1999) {
      range1999.push(year);
    } else if (Number(year) >= 2000 && Number(year) <= 2009) {
      range2009.push(year);
    } else if (Number(year) >= 2010 && Number(year) <= 2019) {
      range2019.push(year);
    } else {
      range2029.push(year);
    }
  });

  const years: Years[] = [
    {
      years: "2020",
      models: range2029.sort((a, b) => Number(b) - Number(a)),
    },
    {
      years: "2010-2019",
      models: range2019.sort((a, b) => Number(b) - Number(a)),
    },
    {
      years: "2000-2009",
      models: range2009.sort((a, b) => Number(b) - Number(a)),
    },
    {
      years: "1990-1999",
      models: range1999.sort((a, b) => Number(b) - Number(a)),
    },
  ];

  return years;
}

export async function getServiceName(type: string) {
  const service = serviceTypes.find((item) => item.value === type)!;
  return service.name;
}

export function slugify(str: string) {
  str = str.replace(/^\s+|\s+$/g, ""); // trim leading/trailing white space
  str = str.toLowerCase(); // convert string to lowercase
  str = str
    .replace(/[^a-z0-9 -]/g, "") // remove any non-alphanumeric characters
    .replace(/\s+/g, "-") // replace spaces with hyphens
    .replace(/-+/g, "-"); // remove consecutive hyphens
  return str;
}

export function arrangeServices(data: Service[]) {
  const services: Service[] = [];
  let nintyKServiceIndex = null;
  let customKServiceIndex = null;

  data.forEach((service: Service, index: number) => {
    if (service.name === "90K/100K Mile Service") {
      nintyKServiceIndex = index;
    } else if (service.name === "Custom Request") {
      customKServiceIndex = index;
    } else {
      services.push(service);
    }
  });

  // add 90K/100K Mile Service at 2nd last position
  if (nintyKServiceIndex !== null) {
    services.push(data[nintyKServiceIndex]);
  }

  // add Custom Request at last position
  if (customKServiceIndex !== null) {
    services.push(data[customKServiceIndex]);
  }

  return services;
}

// Utility function to mask the email
export const maskEmail = (email: string) => {
  const [localPart, domainPart] = email.split("@");

  // Show first 3 characters of the local part and last part of the domain
  const maskedLocal = localPart.slice(0, 3) + "*".repeat(email.length - 5);
  const domain = domainPart.slice(domainPart.lastIndexOf("."));

  return maskedLocal + domain;
};

// Utility function to mask the phone number
export const maskText = (text: string) => {
  // Show only the last 3 digits, replace the rest with *
  return "*".repeat(text.length - 3) + text.slice(-3);
};

// Function to generate a random 10-character code
export function generateReferralCode(size: number) {
  const characters =
    "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
  let code = "";
  for (let i = 0; i < size; i++) {
    code += characters.charAt(Math.floor(Math.random() * characters.length));
  }
  return code;
}

export function formatMinutesToHours(minutes: number): number {
  // Convert minutes to hours
  let hours = minutes / 60;

  // Format based on conditions
  if (Number.isInteger(hours)) {
    return hours;
  } else if (hours * 10 === Math.floor(hours * 10)) {
    return Number(hours.toFixed(1));
  } else {
    return Number(hours.toFixed(2));
  }
}

export const isPast = (date: string | Date): boolean => {
  // Ensure the input date is a Date object
  const inputDate = typeof date === "string" ? new Date(date) : date;

  // Check if inputDate is a valid date
  if (isNaN(inputDate.getTime())) {
    return false;
  }

  // Get the current date
  const currentDate = new Date();

  // Compare input date with current date
  return inputDate < currentDate;
};

export const newSection = (hourlyRate: number) => {
  return {
    id: randomString(),
    title: "",
    price: 0,
    required: true,
    isResponded: false,
    status: "pending",
    priority: "",
    type: "",
    workingHours: 0,
    hourlyRate,
    parts: [],
    method: "add",
  };
};

export const importanceTypes = () => {
  return [
    {
      key: "NOW",
      value: "Recommended Now",
    },
    {
      key: "REC",
      value: "Additional Recommendation",
    },
    {
      key: "FUT",
      value: "Recommended in Near Future",
    },
    {
      key: "OK",
      value: "Good",
    },
  ];
};

export const importance = (key: string) => {
  const importance = importanceTypes().find(
    (type: KeyValue) => type.key === key
  );

  return importance ? importance.value : "";
};

export const importanceColor = (key: string) => {
  const importance = importanceTypes().find(
    (type: KeyValue) => type.key === key
  ) as KeyValue;

  switch (importance.key) {
    case "NOW":
      return "bg-red-50";

    case "ADD":
      return "bg-orrange-50";

    case "FUT":
      return "bg-yellow-50";

    default:
      return "bg-green-50";
  }
};

export const capitalize = (string: string) => {
  return string.charAt(0).toUpperCase() + string.slice(1);
};

export const formatPhoneNumber = (number: string) => {
  const trimmed = number.trim();
  return trimmed.startsWith("+") ? trimmed : "+" + trimmed;
};

export function formatAmount(amount: any) {
  const num = Number(amount);
  return num % 1 === 0 ? num.toString() : num.toFixed(2);
}

export function toRoman(num: number) {
  // if (num < 1 || num > 3999) {
  //   throw new Error("Number out of range (must be between 1 and 3999)");
  // }

  const romanNumerals = [
    { value: 1000, numeral: "m" },
    { value: 900, numeral: "cm" },
    { value: 500, numeral: "d" },
    { value: 400, numeral: "cd" },
    { value: 100, numeral: "c" },
    { value: 90, numeral: "xc" },
    { value: 50, numeral: "l" },
    { value: 40, numeral: "xl" },
    { value: 10, numeral: "x" },
    { value: 9, numeral: "ix" },
    { value: 5, numeral: "v" },
    { value: 4, numeral: "iv" },
    { value: 1, numeral: "i" },
  ];

  let result = "";

  for (const { value, numeral } of romanNumerals) {
    while (num >= value) {
      result += numeral;
      num -= value;
    }
  }

  return result;
}

export function setTimeOfDate(date: Date, timeStr: string) {
  // Split the time string by colon and filter out any empty strings
  const parts = timeStr.split(":").filter((part) => part !== "");
  if (parts.length < 2) {
    throw new Error('Time string must be in the "HH::mm" format.');
  }

  const hours = parseInt(parts[0], 10);
  const minutes = parseInt(parts[1], 10);

  // Set hours, minutes, seconds, and milliseconds
  date.setHours(hours, minutes, 0, 0);
  return date;
}

export const colorOptions = [
  {
    value: "pink",
    label: "Pink",
    class: {
      base: "bg-pink-500 border-pink-500 bg-pink-500/10 hover:bg-pink-500/20 text-pink-500",
      light: "bg-pink-300 border-pink-300 bg-pink-300/10 text-pink-300",
      dark: "dark:bg-pink-700 dark:border-pink-700 bg-pink-700/10 text-pink-700",
    },
  },
  {
    value: "red",
    label: "Red",
    class: {
      base: "bg-red-500 border-red-500 bg-red-500/10 hover:bg-red-500/20 text-red-500",
      light: "bg-red-300 border-red-300 bg-red-300/10 text-red-300",
      dark: "dark:bg-red-700 dark:border-red-700 bg-red-700/10 text-red-700",
    },
  },
  // {
  //   value: "yellow",
  //   label: "Yellow",
  //   class: {
  //     base: "bg-yellow-500 border-yellow-500 bg-yellow-500/10 hover:bg-yellow-500/20 text-yellow-500",
  //     light: "bg-yellow-300 border-yellow-300 bg-yellow-300/10 text-yellow-300",
  //     dark: "dark:bg-yellow-700 dark:border-yellow-700 bg-yellow-700/10 text-yellow-700",
  //   },
  // },
  {
    value: "orange",
    label: "Orange",
    class: {
      base: "bg-orange-500 border-orange-500 bg-orange-500/10 hover:bg-orange-500/20 text-orange-500",
      light: "bg-orange-300 border-orange-300 bg-orange-300/10 text-orange-300",
      dark: "dark:bg-orange-700 dark:border-orange-700 bg-orange-700/10 text-orange-700",
    },
  },
  {
    value: "amber",
    label: "Amber",
    class: {
      base: "bg-amber-500 border-amber-500 bg-amber-500/10 hover:bg-amber-500/20 text-amber-500",
      light: "bg-amber-300 border-amber-300 bg-amber-300/10 text-amber-300",
      dark: "dark:bg-amber-700 dark:border-amber-700 bg-amber-700/10 text-amber-700",
    },
  },
  {
    value: "emerald",
    label: "Emerald",
    class: {
      base: "bg-emerald-500 border-emerald-500 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-500",
      light:
        "bg-emerald-300 border-emerald-300 bg-emerald-300/10 text-emerald-300",
      dark: "dark:bg-emerald-700 dark:border-emerald-700 bg-emerald-700/10 text-emerald-700",
    },
  },
  {
    value: "blue",
    label: "Blue",
    class: {
      base: "bg-blue-500 border-blue-500 bg-blue-500/10 hover:bg-blue-500/20 text-blue-500",
      light: "bg-blue-300 border-blue-300 bg-blue-300/10 text-blue-300",
      dark: "dark:bg-blue-700 dark:border-blue-700 bg-blue-700/10 text-blue-700",
    },
  },
  {
    value: "indigo",
    label: "Indigo",
    class: {
      base: "bg-indigo-500 border-indigo-500 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-500",
      light: "bg-indigo-300 border-indigo-300 bg-indigo-300/10 text-indigo-300",
      dark: "dark:bg-indigo-700 dark:border-indigo-700 bg-indigo-700/10 text-indigo-700",
    },
  },
];

export function activityColor() {
  return "blue";
}

export function generateRandomWord(length = 10) {
  const characters = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
  let word = "";
  for (let i = 0; i < length; i++) {
    word += characters.charAt(Math.floor(Math.random() * characters.length));
  }
  return word.toLowerCase();
}

export function getEstimateTotal(items: EstimateSection[]) {
  return items.reduce((acc, item) => {
    const partsTotal =
      item.parts.reduce(
        (partsAcc, part) =>
          partsAcc +
          part.price * Number(part.quantity) +
          item.hourlyRate * part.workingHours,
        0
      ) +
      item.hourlyRate * item.workingHours;

    return acc + partsTotal;
  }, 0);
}

export function joiningLinksList() {
  return [
    "mechanicLocalWA",
    "mechanicLocalTelegram",
    "mechanicLocalInsta",
    "mechanicLocalFB",
    "mechanicNationalWA",
    "mechanicNationalTelegram",
    "mechanicNationalInsta",
    "mechanicNationalFB",
    "carOwnerLocalWA",
    "carOwnerLocalTelegram",
    "carOwnerLocalInsta",
    "carOwnerLocalFB",
    "carOwnerNationalWA",
    "carOwnerNationalTelegram",
    "carOwnerNationalInsta",
    "carOwnerNationalFB",
  ];
}

export function referralActiveDays() {
  return 40;
}

export const RESTRICTED_SUBDOMAINS = [
  "admin",
  "app",
  "api",
  "www",
  "test",
  "dev",
  "stage",
  "prod",
  "staging",
  "production",
  "secure",
  "account",
  "login",
  "dashboard",
  "a1case",
  // "withinroute",
  // "kidstracing",
  // "tracewithai",
];

export const generateSubdomain = (input: string): string => {
  return input
    .toLowerCase() // Convert to lowercase
    .trim() // Remove whitespace
    .replace(/\s+/g, "-") // Replace spaces with hyphens
    .replace(/[^a-z0-9-]/g, "") // Remove special characters
    .replace(/-+/g, "-") // Replace multiple hyphens with single
    .replace(/^-|-$/g, "") // Remove leading/trailing hyphens
    .slice(0, 30); // Ensure max length of 30
};

export function garageLink(subdomain: string) {
  const protocol = process.env.NODE_ENV === "development" ? "http" : "https";
  return `${protocol}://${subdomain}.${process.env.NEXT_PUBLIC_ROOT_DOMAIN!}`;
}
