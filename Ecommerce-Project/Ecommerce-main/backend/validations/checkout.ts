import { z } from "zod";

export const checkoutSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required.").max(80),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s]{8,15}$/, "Please enter a valid phone number."),
  addressLine: z.string().trim().min(5, "Address line is required.").max(200),
  city: z.string().trim().min(2, "City is required.").max(60),
  state: z.string().trim().min(2, "State is required.").max(60),
  pincode: z
    .string()
    .trim()
    .regex(/^[0-9]{4,10}$/, "Please enter a valid pincode / postal code."),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;
