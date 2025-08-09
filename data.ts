import { Make } from "@/prisma/client";

export const zipCodes = [
  "19020",
  "19054",
  "19055",
  "19056",
  "19057",
  "19007",
  "19021",
  "19154",
  "19053",
  "19047",
  "19030",
  "18966",
  "18954",
  "18940",
  "19067",
  "18977",
];

export const serviceTypes = [
  {
    label: "On Site Service",
    value: "on-site-service",
    name: "On Site",
  },
  {
    label: "Estimate Service",
    value: "estimate-service",
    name: "Estimate",
  },
];

export const makes = [
  {
    name: "Acura",
  },
  {
    name: "Audi",
  },
  {
    name: "BMW",
  },
  {
    name: "Chevrolet",
  },
  {
    name: "Dodge",
  },
  {
    name: "Ford",
  },
  {
    name: "Honda",
  },
  {
    name: "Hyundai",
  },
  {
    name: "Jeep",
  },
  {
    name: "Kia",
  },
  {
    name: "Lexus",
  },
  {
    name: "Mercedes",
  },
  {
    name: "Nissan",
  },
  {
    name: "Subaru",
  },
  {
    name: "Toyota",
  },
  {
    name: "Volkswagen",
  },
];

export const services = [
  {
    image: "cb4d8c3de25146b806010325222ce4ea.png",
    name: "AC Repair",
  },
  {
    image: "cb4d8c3de25146b806010325222ce4ea.png",
    name: "Air Suspension Repair",
  },
  {
    image: "9d1441146659d2f33ffa44ab60795880.png",
    name: "Alternator Replacement",
  },
  {
    image: "cb4d8c3de25146b806010325222ce4ea.png",
    name: "Axle/CV Shaft Assembly Replacement", // no
  },
  {
    image: "b663b116161e112d3b2b4232dbad4e64.png",
    name: "Brake Pads Replacement",
  },
  {
    image: "9e8b31ec9e9269c8021a95bb907b647a.png",
    name: "Battery Replacement",
  },
  {
    image: "46c7261c12843f39b94b786b3fcf4d8f.png",
    name: "Shock/Strut Replacement",
  },
  {
    image: "da72cd9df3e71c36ee13da276c3b515b.png",
    name: "Radiator Replacement",
  },
  {
    image: "51d2959256bcefc09c13307284583af3.png",
    name: "Fuel Pump Replacement", // no
  },
  {
    image: "cb4d8c3de25146b806010325222ce4ea.png",
    name: "Oxygen Sensor Replacement",
  },
  {
    image: "cb4d8c3de25146b806010325222ce4ea.png",
    name: "Power Steering Repair",
  },
  {
    image: "cb4d8c3de25146b806010325222ce4ea.png",
    name: "Serpentine/Drive Belt Replacement", // no
  },
  {
    image: "e66519b91a2eb6952abcb2fb48015fe8.png",
    name: "Spark Plugs Replacement",
  },
  {
    image: "cb4d8c3de25146b806010325222ce4ea.png",
    name: "Thermostat Replacement",
  },
  {
    image: "cb4d8c3de25146b806010325222ce4ea.png",
    name: "Timing Belt Replacement", // no
  },
  {
    image: "cb4d8c3de25146b806010325222ce4ea.png",
    name: "Valve Cover Gasket Replacement",
  },
  {
    image: "b8b8c8815b2a2be4cc2ae9801399aa88.png",
    name: "Water Pump Replacement",
  },
  {
    image: "cb4d8c3de25146b806010325222ce4ea.png",
    name: "Wheel Bearings Replacement",
  },
  {
    image: "cb4d8c3de25146b806010325222ce4ea.png",
    name: "90K/100K Mile Service",
  },
  {
    image: "cb4d8c3de25146b806010325222ce4ea.png",
    name: "Custom Request",
  },
];

export const onsiteServices = [
  {
    id: "battery-installation",
    title: "on site battery installation",
    image: "2db4c7f3df4559c209f349dd7ea9c646.png",
    description: "",
  },
  {
    id: "spare-swap",
    title: "on-site Spare swap",
    image: "61550751fc3a74003384880572b5e8b9.png",
    description: "",
  },
  {
    id: "ac-recharge",
    title: "on-site AC Recharge",
    image: "cf909edda43bb11f5582bceca2249cb6.png",
    description: "",
  },
];

export const batteryWarrantyPeriods = [
  {
    key: "1 Year",
    value: "1 Year",
  },
  {
    key: "2 Year",
    value: "2 Year",
  },
  {
    key: "3 Year",
    value: "3 Year",
  },
];
export const refrigerantTypes = [
  {
    key: "R12",
    value: "R12",
  },
  {
    key: "R134a",
    value: "R134a",
  },
  {
    key: "R1234yf",
    value: "R1234yf",
  },
];

export const urgencies = [
  {
    key: "Yes",
    value: "Yes [+$100]",
  },
  {
    key: "No",
    value: "No, I will take regular service.",
  },
];

export const answerTypes = [
  {
    key: "multiple",
    value: "Multiple Selection",
  },
  {
    key: "choose-one",
    value: "Choose One",
  },
  {
    key: "upload-estimate",
    value: "Upload Estimate",
  },
  {
    key: "supplementary-services",
    value: "Supplementary Services",
  },
  {
    key: "input-number",
    value: "Input Number",
  },
  {
    key: "input-text",
    value: "Input Text",
  },
  {
    key: "textarea",
    value: "Textarea",
  },
  // {
  //   key: "vehicle",
  //   value: "Vehicle Information",
  // },
  {
    key: "image",
    value: "Image",
  },
  {
    key: "video",
    value: "Video",
  },
  // {
  //   key: "contact-info",
  //   value: "Contact Information",
  // },
  // {
  //   key: "finalize",
  //   value: "Finalize",
  // },
];

export const requirements = [
  {
    key: "Required",
    value: "Required",
  },
  {
    key: "Skip",
    value: "Skip",
  },
];

export const questionsTemplates = [
  {
    id: "why-issue",
    type: "Why Issue",
    question: "Why are we replacing the ",
    answerType: "multiple",
    options: [],
  },
  {
    id: "supplementary-services",
    type: "Supplementry Services",
    question: "Suggested supplementary services",
    answerType: "supplementary-services",
    options: [],
  },
  {
    id: "replacement",
    type: "Replacement",
    question: "What are we replacing?",
    answerType: "supplementary-services",
    options: [],
  },
  {
    id: "evaluate",
    type: "evaluate issue",
    question: "Have you had issue evaluated?",
    answerType: "choose-one",
    options: [
      {
        id: "",
        label: "No",
        value: "No",
      },
      {
        id: "",
        label: "Yes",
        value: "Yes",
      },
    ],
  },
  {
    id: "evaluate-us",
    type: "evaluate issue by us",
    question: "Do you want us to evaluate the issue?",
    answerType: "choose-one",
    options: [
      {
        id: "",
        label: "No",
        value: "No",
      },
      {
        id: "",
        label: "Yes",
        value: "Yes",
      },
    ],
  },
  {
    id: "has-repair",
    type: "Has Repair Estimate",
    question: "Do you have a repair estimate from an auto repair facility?",
    answerType: "choose-one",
    options: [
      {
        id: "",
        label: "No",
        value: "No",
      },
      {
        id: "",
        label: "Yes",
        value: "Yes",
      },
    ],
  },
  {
    id: "upload-estimate",
    type: "Upload Estimate",
    question: "Upload your estimate",
    answerType: "upload-estimate",
    options: [],
  },
  {
    id: "has-crash",
    type: "Has Crash",
    question: "Has the vehicle been in front end minor/major crash?",
    answerType: "choose-one",
    options: [
      {
        id: "",
        label: "No",
        value: "No",
      },
      {
        id: "",
        label: "Yes",
        value: "Yes",
      },
    ],
  },
  {
    id: "urgency-24-hours",
    type: "Urgency 24 Hours",
    question:
      "Do you want an immediate 24-hour service for an additional $100?",
    answerType: "choose-one",
    options: [
      {
        id: "",
        label: "No",
        value: "No, I will take regular service.",
      },
      {
        id: "",
        label: "Yes",
        value: "Yes [+$100]",
      },
    ],
  },
  {
    id: "parts-type",
    type: "Parts Type",
    question: "How do you want an estimate with parts type?",
    answerType: "choose-one",
    options: [
      {
        id: "",
        label: "genuine-parts",
        value:
          "Also include a quote with factory genuine replacement parts (will delay service by at least 7 days)",
      },
      {
        id: "",
        label: "local-parts",
        value: "Quote with only OE (after market) replacement parts",
      },
    ],
  },
];

export const questionTypes = ["independent", "dependent"];
export const dependentTypes = ["equal", "include"];

export const models = [
  "ACCORD",
  "Civic",
  "Honda CR-V",
  "Honda HR-V",
  "Honda Fit",
  "Honda Insight",
  "Honda Clarity",
  "Honda Passport",
];

export const years = [
  {
    years: "2020",
    models: ["2024", "2023", "2022", "2021", "2020"],
  },
  {
    years: "2010-2019",
    models: ["2019", "2018", "2017", "2016", "2015", "2014", "2013"],
  },
  {
    years: "2000-2009",
    models: ["2009", "2008", "2007", "2006", "2005", "2004", "2003", "2002"],
  },
  {
    years: "1990-1999",
    models: [
      "1999",
      "1998",
      "1997",
      "1996",
      "1995",
      "1994",
      "1993",
      "1992",
      "1991",
      "1990",
    ],
  },
];

export const trims = ["LX", "EX", "ELX"];
export const transmissions = ["Automatic", "Manual"];
export const drivetrains = ["FWD", "RWD", "AWD", "4WD"];

export const mechanicsIds = [
  "cm0ul7ruz0001kd5tkjzaexhx",
  "cm1evjnn7000a7p7d9nh0il1m",
];

export const vehicleMakes: Make[] = [
  {
    id: "cm0uns53y0000rmzf6o8r0y81",
    name: "Acura",
    logo: "https://pub-3946211adc254760a28a93fe459840ec.r2.dev/WwZkJrNI2n.png",
    active: true,
    createdAt: new Date("2024-09-09T07:05:39.550Z"),
    updatedAt: new Date("2024-09-10T05:10:05.048Z"),
  },
  {
    id: "cm0vxabf60001rmzfh79u1iub",
    name: "Audi",
    logo: "https://pub-3946211adc254760a28a93fe459840ec.r2.dev/YCRWczn29H.png",
    active: true,
    createdAt: new Date("2024-09-10T04:19:30.257Z"),
    updatedAt: new Date("2024-09-10T04:19:30.257Z"),
  },
  {
    id: "cm0vxgecp0002rmzfxuin3t1o",
    name: "BMW",
    logo: "https://pub-3946211adc254760a28a93fe459840ec.r2.dev/q38hVYlPOg.png",
    active: true,
    createdAt: new Date("2024-09-10T04:24:13.992Z"),
    updatedAt: new Date("2024-09-10T04:24:13.992Z"),
  },
  {
    id: "cm0vxgox10003rmzfsuvbugys",
    name: "Chevrolet",
    logo: "https://pub-3946211adc254760a28a93fe459840ec.r2.dev/mJpeTbsF9I.png",
    active: true,
    createdAt: new Date("2024-09-10T04:24:27.686Z"),
    updatedAt: new Date("2024-09-10T04:24:27.686Z"),
  },
  {
    id: "cm0vxily3000armzftjlyivp5",
    name: "Lexus",
    logo: "https://pub-3946211adc254760a28a93fe459840ec.r2.dev/q5VrUGF4X4.png",
    active: true,
    createdAt: new Date("2024-09-10T04:25:57.147Z"),
    updatedAt: new Date("2024-09-10T04:25:57.147Z"),
  },
  {
    id: "cm0vxj85r000crmzf2hh8vlug",
    name: "Nissan",
    logo: "https://pub-3946211adc254760a28a93fe459840ec.r2.dev/zpf8mIE0Mf.png",
    active: true,
    createdAt: new Date("2024-09-10T04:26:25.934Z"),
    updatedAt: new Date("2024-09-10T04:26:25.934Z"),
  },
];
