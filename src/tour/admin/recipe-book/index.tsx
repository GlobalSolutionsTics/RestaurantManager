import { TourCookieButton } from "@/tour/TourCookieButton";
import { useTourAutoStart } from "@/tour/useTourAutoStart";
import { HelpOutlineRounded } from "@mui/icons-material";
import { TourProvider, useTour } from "@reactour/tour";
import { useEffect, useState, type ReactNode } from "react";
import { RECIPE_TOUR_COOKIE, recipeTourSteps } from "./constants";

export function RecipeTourHelp({
  editorOpen,
  onOpenEditor,
  disabled,
}: {
  editorOpen: boolean;
  onOpenEditor: () => void;
  disabled: boolean;
}) {
  const { setCurrentStep, setIsOpen } = useTour();
  const [requested, setRequested] = useState(false);

  useTourAutoStart(RECIPE_TOUR_COOKIE, disabled, () => setRequested(true));

  useEffect(() => {
    if (!requested || disabled) return;
    if (!editorOpen) {
      onOpenEditor();
      return;
    }
    setCurrentStep(0);
    setIsOpen(true);
    setRequested(false);
  }, [
    disabled,
    editorOpen,
    onOpenEditor,
    requested,
    setCurrentStep,
    setIsOpen,
  ]);

  return (
    <TourCookieButton
      tour={RECIPE_TOUR_COOKIE}
      action='reset'
      title='Tour del recetario'
      aria-label='Abrir tour del recetario'
      disabled={disabled}
      className='grid h-10 w-10 place-items-center rounded-full bg-white/15 hover:bg-white/25 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white disabled:opacity-50'
      onSuccess={() => setRequested(true)}
    >
      <HelpOutlineRounded />
    </TourCookieButton>
  );
}

export function RecipeTour({ children }: { children: ReactNode }) {
  return (
    <TourProvider
      steps={recipeTourSteps}
      disableInteraction
      showDots={false}
      onClickMask={() => {}}
      accessibilityOptions={{
        closeButtonAriaLabel: "Cerrar tour",
        showNavigationScreenReaders: true,
      }}
      styles={{
        popover: (base) => ({
          ...base,
          borderRadius: 16,
          color: "#0f172a",
          maxWidth: "min(26rem, calc(100vw - 2rem))",
        }),
      }}
      prevButton={({ currentStep, setCurrentStep }) =>
        currentStep > 0 ? (
          <button type='button' onClick={() => setCurrentStep(currentStep - 1)}>
            Anterior
          </button>
        ) : null
      }
      nextButton={({ currentStep, stepsLength, setCurrentStep, setIsOpen }) => {
        const last = currentStep === stepsLength - 1;
        return last ? (
          <TourCookieButton
            tour={RECIPE_TOUR_COOKIE}
            action='complete'
            className='rounded-lg bg-blue-dark px-3 py-2 text-white'
            onSuccess={() => setIsOpen(false)}
          >
            Finalizar tour
          </TourCookieButton>
        ) : (
          <button
            type='button'
            className='rounded-lg bg-blue-dark px-3 py-2 text-white'
            onClick={() => setCurrentStep(currentStep + 1)}
          >
            Siguiente
          </button>
        );
      }}
    >
      {children}
    </TourProvider>
  );
}
