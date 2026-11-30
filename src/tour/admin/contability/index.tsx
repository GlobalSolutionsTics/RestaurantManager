import { TourCookieButton } from "@/tour/TourCookieButton";
import { useTourAutoStart } from "@/tour/useTourAutoStart";
import { HelpOutlineRounded } from "@mui/icons-material";
import { TourProvider, useTour, type StepType } from "@reactour/tour";
import { type ReactNode } from "react";
import { TicketCheck } from "@/ui/financial/components/ticketCheck";
import {
  CONTABILITY_ORDERS_SELECTOR,
  CONTABILITY_TOUR_COOKIE,
  contabilityTourSteps,
  exampleOrder,
} from "./constants";

const popoverStyles = {
  "--reactour-accent": "#204278",
  borderRadius: 16,
  color: "#0f172a",
  maxWidth: "min(26rem, calc(100vw - 2rem))",
};

const steps: StepType[] = [
  ...contabilityTourSteps,
  {
    selector: CONTABILITY_ORDERS_SELECTOR,
    position: "center",
    styles: {
      popover: (base) => ({
        ...base,
        ...popoverStyles,
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
        transition: "none",
        width: "calc(100vw - 2rem)",
        maxHeight: "calc(100dvh - 2rem)",
        display: "flex",
        flexDirection: "column",
        padding: "2.25rem 1rem 1rem",
      }),
      controls: (base) => ({
        ...base,
        marginTop: 12,
        flexShrink: 0,
        gap: 8,
      }),
    },
    content: () => (
      <div
        role='region'
        aria-labelledby='contability-tour-example-title'
        className='min-h-0 space-y-3 overflow-y-auto overscroll-contain'
        tabIndex={0}
      >
        <h2
          id='contability-tour-example-title'
          className='text-lg font-semibold'
        >
          Detalle de la orden de ejemplo
        </h2>
        <p>
          En el detalle verás la mesa, la fecha del servicio, los comensales y
          los platillos con sus cantidades y precios. Si se dividió la cuenta,
          verás qué pidió cada persona y cuánto le corresponde. Al final
          aparecen el método de pago, el total, el importe recibido y el cambio.
        </p>
        <TicketCheck order={exampleOrder} />
      </div>
    ),
  },
];

export function ContabilityTourHelp() {
  const { setCurrentStep, setIsOpen } = useTour();
  function open() {
    setCurrentStep(0);
    setIsOpen(true);
  }
  useTourAutoStart(CONTABILITY_TOUR_COOKIE, false, open);

  return (
    <TourCookieButton
      tour={CONTABILITY_TOUR_COOKIE}
      action='reset'
      aria-label='Abrir tour de contabilidad'
      title='Tour de contabilidad'
      className='absolute right-5 top-5 grid h-10 w-10 place-items-center rounded-full bg-white/15 hover:bg-white/25 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:right-8 sm:top-8'
      onSuccess={open}
    >
      <HelpOutlineRounded />
    </TourCookieButton>
  );
}

export function ContabilityTour({ children }: { children: ReactNode }) {
  return (
    <TourProvider
      steps={steps}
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
          ...popoverStyles,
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
            tour={CONTABILITY_TOUR_COOKIE}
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
