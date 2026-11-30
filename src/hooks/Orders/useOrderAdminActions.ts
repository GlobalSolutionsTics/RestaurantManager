import type { PaymentChange } from "@/components/admin/paymentForm/types";
import { editPaymentInformationServiceV2 } from "@/services/order";
import { TOKEN_ID } from "@/utils/strings";
import { useRef, useState } from "react";

export function useOrderAdminActions(id: string, hasPayment: boolean) {
  const [paymentInfo, setPaymentInfo] = useState<PaymentChange>();
  const [isSaved, setIsSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const pending = useRef(false);

  async function handleSavePaymentInfo() {
    if (
      !paymentInfo ||
      paymentInfo.isIncomplete ||
      hasPayment ||
      isSaved ||
      pending.current
    )
      return false;
    pending.current = true;
    setSaving(true);
    try {
      const token = sessionStorage.getItem(TOKEN_ID);
      const payment = { ...paymentInfo, version: 2 };
      if (
        !token ||
        !(await editPaymentInformationServiceV2(token, id, payment))
      )
        return false;
      setIsSaved(true);
      return true;
    } catch {
      return false;
    } finally {
      pending.current = false;
      setSaving(false);
    }
  }

  return {
    handleSavePaymentInfo,
    setPaymentInfo,
    isSaved,
    saving,
    paymentInfo,
  };
}
