"use client";

import { useSearchParams } from "next/navigation";
import { QuoteBookingForm } from "./QuoteBookingForm";

export function QuoteFormWithQuery() {
  const searchParams = useSearchParams();
  const service = searchParams.get("service") ?? undefined;
  const area = searchParams.get("area") ?? "";

  return <QuoteBookingForm defaultService={service} defaultPostcode={area} idPrefix="page-quote" />;
}
