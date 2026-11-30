import { useEffect, useRef } from "react";
import { isTourCompleted } from "@/services/tourCookies";

export function useTourAutoStart(
  tour: string,
  disabled: boolean,
  open: () => void,
) {
  const checked = useRef("");
  const openRef = useRef(open);
  openRef.current = open;

  useEffect(() => {
    if (!tour || disabled || checked.current === tour) return;
    let active = true;
    void isTourCompleted(tour)
      .then((completed) => {
        if (!active) return;
        checked.current = tour;
        if (!completed) openRef.current();
      })
      .catch(() => {
        // The help button remains available if the status request fails.
      });
    return () => {
      active = false;
    };
  }, [tour, disabled]);
}
