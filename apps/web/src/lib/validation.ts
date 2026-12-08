import { z } from "zod";

/**
 * FR-05: Bangladesh mobile numbers (11 digits starting with 01, valid operator prefix 013-019).
 */
export const bdPhoneRegex = /^01[3-9]\d{8}$/;

export function normalizeBdPhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("8801") && digits.length === 13) {
    return digits.slice(2);
  }
  return digits;
}

export const bdPhoneSchema = z
  .string()
  .trim()
  .transform(normalizeBdPhone)
  .refine((val) => bdPhoneRegex.test(val), {
    message: "Enter a valid 11-digit Bangladesh mobile number starting with 01.",
  });

export const checkoutSchema = z
  .object({
    customerName: z
      .string()
      .trim()
      .min(2, "Please enter your full name.")
      .max(80, "Name is too long."),
    phone: bdPhoneSchema,
    areaId: z.string().min(1, "Please select a delivery area."),
    deliveryAddress: z
      .string()
      .trim()
      .min(8, "Enter house/road, area, and landmark for delivery.")
      .max(250, "Address is too long."),
    paymentMethod: z.enum(["cod", "bkash", "nagad"]),
    transactionId: z.string().trim().optional(),
    senderPhone: z.string().trim().optional(),
    orderNote: z.string().trim().max(300, "Note must be under 300 characters.").optional(),
  })
  .superRefine((data, ctx) => {
    if (data.paymentMethod === "bkash" || data.paymentMethod === "nagad") {
      if (!data.transactionId || data.transactionId.length < 6) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["transactionId"],
          message: `Enter your ${data.paymentMethod === "bkash" ? "bKash" : "Nagad"} Transaction ID (at least 6 characters).`,
        });
      }
      if (data.senderPhone && data.senderPhone.length > 0) {
        const normalized = normalizeBdPhone(data.senderPhone);
        if (!bdPhoneRegex.test(normalized)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["senderPhone"],
            message: "Enter a valid 11-digit sender mobile number (or leave blank).",
          });
        }
      }
    }
  });

export type CheckoutFormValues = z.infer<typeof checkoutSchema>;

export const orderLookupSchema = z.object({
  orderNumber: z
    .string()
    .trim()
    .min(5, "Enter your order number (e.g., ART-261208-4821)."),
  phone: bdPhoneSchema,
});

export const restockNotifySchema = z.object({
  phone: bdPhoneSchema,
});
