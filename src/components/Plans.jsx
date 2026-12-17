import prenatal from "../assets/prenatal.png";
import postnatal from "../assets/postnatal.png";
import pro from "../assets/pro.png";
import tone from "../assets/tone.png";
import elite from "../assets/elite.png";
import prenatalmob from "../assets/mobile/prenatal.png";
import postnatalmob from "../assets/mobile/postnatal.png";
import promob from "../assets/mobile/pro.png";
import tonemob from "../assets/mobile/tone.png";
import elitemob from "../assets/mobile/elite.png";

// Edit these two shared lines to your real copy.
const CALLS = "Input call + induction call + 3 review calls with nutrition experts (1st month)";
const FIT = "Induction call + post-plan call + 2 review calls with fitness experts (1st month)";

export const defaultPlans = [
  {
    icon: "Heart",
    name: "Pregnancy Nutrition & Fitness",
    mobimg: prenatalmob,
    img: prenatal,
    group: "Weight management",
    tag: "Blossom",
    bg: "#ff9d1a",
    for: "Expecting mothers",
    stat: ["36+", "live group prenatal workout sessions"],
    features: [
      CALLS,
      FIT,
      "Customised diet plan with periodic revisions",
      "36+ live group prenatal workout sessions",
      "Diet & fitness review calls, twice monthly",
      "Meal plate review and progress follow-up on WhatsApp",
      "Access to recipe vault",
    ],
    payLinks: {
  "6": "https://your-payment-link-6",
  "9": "https://your-payment-link-9",
  "12": "https://your-payment-link-12",
}
  },
  {
    icon: "Activity",
    name: "Postpartum Recovery & Fitness",
    mobimg: postnatalmob,
    img: postnatal,
    group: "Weight management",
    tag: "Queen",
    bg: "#f2d64b",
    for: "New mothers, incl. diastasis recti",
    stat: ["41+", "live group postnatal & DR workout sessions"],
    features: [
      CALLS,
      FIT,
      "Customised diet plan with periodic revisions",
      "41+ live group postnatal & DR workout sessions",
      "Diet & fitness review calls, twice monthly",
      "Meal plate review and progress follow-up on WhatsApp",
      "Monthly revisions to diet plan", // near-duplicate of the diet line above; consider removing
      "Access to recipe vault",
    ],
    payLinks: {
  "6": "https://your-payment-link-6",
  "9": "https://your-payment-link-9",
  "12": "https://your-payment-link-12",
},
  },
  {
    icon: "User",
    name: "Weight Management & Fitness",
    mobimg: promob,
    img: pro,
    group: "Weight management",
    tag: "Pro",
    bg: "#fde98a",
    for: "Healthy adults",
    stat: ["23+", "live group workout sessions"],
    features: [
      CALLS,
      "Customised diet plan with periodic revisions",
      "23+ live group workout sessions",
      "Diet review calls, twice monthly",
      "Daily meal plate review and progress follow-up on WhatsApp",
      "Access to recipe vault",
    ],
    payLinks: {
  "6": "https://your-payment-link-6",
  "9": "https://your-payment-link-9",
  "12": "https://your-payment-link-12",
},
  },
  {
    icon: "Stethoscope",
    name: "Weight Management & Health Support",
    mobimg: elitemob,
    img: elite,
    group: "Weight management",
    tag: "Elite",
    bg: "#d9c7b0",
    for: "Managing a medical condition",
    stat: ["41+", "live group workout sessions"],
    features: [
      CALLS,
      FIT,
      "Customised diet & workout plan with periodic revisions",
      "41+ live group workout sessions",
      "Diet & fitness review calls, twice monthly",
      "Daily meal plate review and progress follow-up on WhatsApp",
      "Access to recipe vault",
    ],
    payLinks: {
  "6": "https://your-payment-link-6",
  "9": "https://your-payment-link-9",
  "12": "https://your-payment-link-12",
},
  },
  {
    icon: "Dumbbell",
    name: "Strength & Body Toning", // removed the leading tab
    mobimg: tonemob,
    img: tone,
    group: "Body toning",
    tag: "Tone Up", // removed the trailing space
    bg: "#14110d",
    dark: true,
    for: "Building strength & shape",
    stat: ["1:1", "video consultations with your coach"],
    features: [
      "Smart nutrition guidance",
      "Exclusive 1:1 video consultations",
      "Expert-guided fitness training",
      "Progress monitoring",
    ],
    payLinks: {
  "6": "https://your-payment-link-6",
  "9": "https://your-payment-link-9",
  "12": "https://your-payment-link-12",
},
  },
];