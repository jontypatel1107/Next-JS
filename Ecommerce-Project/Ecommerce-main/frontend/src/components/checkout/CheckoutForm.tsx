"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { checkoutSchema, type CheckoutInput } from "@/backend/validations/checkout";
import { placeOrderAction } from "@/backend/actions/order.actions";
import { calculateOrderTotals } from "@/backend/lib/pricing";
import type { ICartItemDTO } from "@/types";
import Button from "@/components/ui/Button";

export default function CheckoutForm({
  items,
  defaultName,
}: {
  items: ICartItemDTO[];
  defaultName?: string;
}) {
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutInput>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      fullName: defaultName ?? "",
      phone: "",
      addressLine: "",
      city: "",
      state: "",
      pincode: "",
    },
  });

  const { subtotal, shippingFee, total } = calculateOrderTotals(items);

  async function onSubmit(data: CheckoutInput) {
    setServerError("");
    const res = await placeOrderAction(data);
    if (res && !res.success) {
      setServerError(res.message);
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-3">
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-5 rounded-2xl border border-[var(--border)] bg-white p-6 lg:col-span-2"
        noValidate
      >
        <div>
          <h2 className="font-editorial text-xl font-semibold">Shipping Address</h2>
          <p className="mt-0.5 text-xs text-[var(--muted)]">
            Payment Method:{" "}
            <span className="font-semibold text-[var(--primary)]">
              Cash on Delivery (COD)
            </span>
          </p>
        </div>

        {serverError && (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {serverError}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="checkout-fullName" className="block text-sm font-medium">
              Full Name
            </label>
            <input
              id="checkout-fullName"
              type="text"
              {...register("fullName")}
              aria-describedby={errors.fullName ? "err-fullName" : undefined}
              className="mt-1.5 w-full rounded-lg border border-[var(--border)] px-3.5 py-2 text-sm focus:border-[var(--primary)] focus:outline-none"
            />
            {errors.fullName && (
              <p id="err-fullName" role="alert" className="mt-1 text-xs text-red-600">
                {errors.fullName.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="checkout-phone" className="block text-sm font-medium">
              Phone Number
            </label>
            <input
              id="checkout-phone"
              type="tel"
              {...register("phone")}
              aria-describedby={errors.phone ? "err-phone" : undefined}
              className="mt-1.5 w-full rounded-lg border border-[var(--border)] px-3.5 py-2 text-sm focus:border-[var(--primary)] focus:outline-none"
              placeholder="+91 98765 43210"
            />
            {errors.phone && (
              <p id="err-phone" role="alert" className="mt-1 text-xs text-red-600">
                {errors.phone.message}
              </p>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="checkout-addressLine" className="block text-sm font-medium">
            Address Line
          </label>
          <input
            id="checkout-addressLine"
            type="text"
            {...register("addressLine")}
            aria-describedby={errors.addressLine ? "err-addressLine" : undefined}
            className="mt-1.5 w-full rounded-lg border border-[var(--border)] px-3.5 py-2 text-sm focus:border-[var(--primary)] focus:outline-none"
            placeholder="House no., Street, Landmark"
          />
          {errors.addressLine && (
            <p id="err-addressLine" role="alert" className="mt-1 text-xs text-red-600">
              {errors.addressLine.message}
            </p>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="checkout-city" className="block text-sm font-medium">
              City
            </label>
            <input
              id="checkout-city"
              type="text"
              {...register("city")}
              aria-describedby={errors.city ? "err-city" : undefined}
              className="mt-1.5 w-full rounded-lg border border-[var(--border)] px-3.5 py-2 text-sm focus:border-[var(--primary)] focus:outline-none"
            />
            {errors.city && (
              <p id="err-city" role="alert" className="mt-1 text-xs text-red-600">
                {errors.city.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="checkout-state" className="block text-sm font-medium">
              State
            </label>
            <input
              id="checkout-state"
              type="text"
              {...register("state")}
              aria-describedby={errors.state ? "err-state" : undefined}
              className="mt-1.5 w-full rounded-lg border border-[var(--border)] px-3.5 py-2 text-sm focus:border-[var(--primary)] focus:outline-none"
            />
            {errors.state && (
              <p id="err-state" role="alert" className="mt-1 text-xs text-red-600">
                {errors.state.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="checkout-pincode" className="block text-sm font-medium">
              Pincode
            </label>
            <input
              id="checkout-pincode"
              type="text"
              {...register("pincode")}
              aria-describedby={errors.pincode ? "err-pincode" : undefined}
              className="mt-1.5 w-full rounded-lg border border-[var(--border)] px-3.5 py-2 text-sm focus:border-[var(--primary)] focus:outline-none"
            />
            {errors.pincode && (
              <p id="err-pincode" role="alert" className="mt-1 text-xs text-red-600">
                {errors.pincode.message}
              </p>
            )}
          </div>
        </div>

        <Button
          type="submit"
          size="lg"
          disabled={isSubmitting}
          className="w-full rounded-full"
        >
          {isSubmitting ? "Placing Order..." : "Place Order (Cash on Delivery)"}
        </Button>
      </form>

      {/* Order Summary */}
      <aside className="h-fit rounded-2xl border border-[var(--border)] bg-white p-6">
        <h2 className="font-editorial text-xl font-semibold">Order Summary</h2>
        <ul className="mt-4 space-y-3 border-b border-[var(--border)] pb-4 text-sm">
          {items.map((item) => (
            <li
              key={`${item.productId}-${item.variant}`}
              className="flex items-start justify-between gap-3"
            >
              <div>
                <p className="font-medium">{item.name}</p>
                <p className="text-xs text-[var(--muted)]">
                  {item.variant} &times; {item.quantity}
                </p>
              </div>
              <span className="tabular-nums font-medium">
                ₹{(item.price * item.quantity).toLocaleString("en-IN")}
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-4 space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-[var(--muted)]">Subtotal</span>
            <span className="tabular-nums">₹{subtotal.toLocaleString("en-IN")}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[var(--muted)]">Shipping</span>
            <span className="tabular-nums">
              {shippingFee === 0 ? "Free" : `₹${shippingFee}`}
            </span>
          </div>
          <div className="flex justify-between border-t border-[var(--border)] pt-3 text-base font-bold">
            <span>Total</span>
            <span className="tabular-nums">₹{total.toLocaleString("en-IN")}</span>
          </div>
        </div>
      </aside>
    </div>
  );
}
