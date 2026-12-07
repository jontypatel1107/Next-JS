"use server";

import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { connectToDatabase } from "@/backend/lib/mongodb";
import { User } from "@/backend/models/User";
import { registerSchema } from "@/backend/validations/auth";
import type { ActionResult } from "@/types";

export async function registerAction(
  _prevState: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  const raw = {
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
    confirmPassword: String(formData.get("confirmPassword") ?? ""),
  };

  const parsed = registerSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      success: false,
      message: "Please fix the highlighted errors.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const rawCallback = String(formData.get("callbackUrl") ?? "").trim();
  const safeCallbackUrl =
    rawCallback.startsWith("/") && !rawCallback.startsWith("//")
      ? rawCallback
      : "/";

  try {
    await connectToDatabase();

    const normalizedEmail = parsed.data.email.toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return {
        success: false,
        message: "An account with this email already exists.",
        fieldErrors: {
          email: ["An account with this email already exists."],
        },
      };
    }

    const hashedPassword = await bcrypt.hash(parsed.data.password, 10);

    await User.create({
      name: parsed.data.name,
      email: normalizedEmail,
      password: hashedPassword,
      role: "USER",
    });
  } catch {
    return {
      success: false,
      message: "Unable to create account right now. Please try again.",
    };
  }

  const params = new URLSearchParams({ registered: "1" });
  if (safeCallbackUrl !== "/") {
    params.set("callbackUrl", safeCallbackUrl);
  }
  redirect(`/login?${params.toString()}`);
}
