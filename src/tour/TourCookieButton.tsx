import { useRef, useState, type ComponentProps } from "react";
import { completeTour, resetTour } from "@/services/tourCookies";

export function TourCookieButton({
  tour,
  action,
  onSuccess,
  disabled,
  children,
  ...props
}: Omit<ComponentProps<"button">, "onClick"> & {
  tour: string;
  action: "complete" | "reset";
  onSuccess: () => void;
}) {
  const pending = useRef(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  async function handleClick() {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    setFailed(false);
    try {
      if (tour) {
        await (action === "complete" ? completeTour(tour) : resetTour(tour));
      }
      onSuccess();
    } catch {
      setFailed(true);
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  return (
    <>
      <button
        {...props}
        type='button'
        disabled={disabled || busy}
        onClick={handleClick}
      >
        {children}
      </button>
      {failed && (
        <span role='alert' className='block text-sm'>
          {action === "complete"
            ? "No se pudo guardar la finalización. Verifica que las cookies estén habilitadas y vuelve a intentarlo."
            : "No se pudo reiniciar el tour. Vuelve a intentarlo."}
        </span>
      )}
    </>
  );
}
