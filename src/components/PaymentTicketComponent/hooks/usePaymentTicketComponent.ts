import { textToString } from "@/utils/formats";
import type { PaymentTicketProps } from "../interfaces";

export function usePaymentTicketComponent(
  information: PaymentTicketProps["information"],
) {
  const paymentTotal = Number(information.payment?.total ?? 0);
  return { paymentTotal, paymentTotalInWords: textToString(paymentTotal) };
}
