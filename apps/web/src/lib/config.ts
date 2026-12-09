export const SITE_CONFIG = {
  name: "Aarot",
  tagline: "Direct wholesale catalog for home, kitchen & appliances",
  description:
    "Browse real-photo crockery, kitchen tools, mugs, appliances, and water heaters from verified local wholesale sellers. Order online with Cash on Delivery, bKash, or Nagad.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://aarot.example.com",
  currencyLabel: "Tk",
  currencyCode: "BDT",
  ownerWhatsApp: "8801711000000", // Replace with live owner WhatsApp (country code + number, no +)
  supportPhone: "01711-000000",
  socials: {
    facebook: "https://facebook.com",
    instagram: "https://instagram.com",
    youtube: "https://youtube.com",
  },
  marketCloseTime: "8:00 PM",
  payments: {
    bkash: {
      label: "bKash",
      number: "01711-000000",
      accountType: "Personal (Send Money)",
    },
    nagad: {
      label: "Nagad",
      number: "01711-000000",
      accountType: "Personal (Send Money)",
    },
  },
  deliveryAreas: [
    { id: "dhaka-city", label: "Inside Dhaka City", feeTk: 70, eta: "Next day delivery" },
    { id: "dhaka-suburb", label: "Dhaka Suburbs (Savar, Gazipur, Narayanganj)", feeTk: 100, eta: "1–2 days" },
    { id: "outside-dhaka", label: "Outside Dhaka (Nationwide Courier)", feeTk: 130, eta: "2–4 days" },
  ] as const,
  analytics: {
    fbPixelId: process.env.NEXT_PUBLIC_FB_PIXEL_ID || "",
    gaMeasurementId: process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || "",
  },
} as const;

export type DeliveryAreaId = (typeof SITE_CONFIG.deliveryAreas)[number]["id"];
