import { CloseRounded } from "@mui/icons-material";
import { Drawer, IconButton } from "@mui/material";
import type { TicketModalProps } from "../type";

export const TicketModalCheck = ({
  isOpen,
  onClose,
  children,
}: TicketModalProps) => (
  <Drawer
    anchor='right'
    open={isOpen}
    onClose={onClose}
    PaperProps={{
      role: "dialog",
      "aria-modal": true,
      "aria-labelledby": "financial-ticket-title",
      sx: { width: { xs: "100%", sm: 560 } },
    }}
  >
    <header className='sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3 sm:px-6'>
      <h2
        id='financial-ticket-title'
        className='text-xl font-semibold text-blue-dark'
      >
        Detalle de la orden
      </h2>
      <IconButton aria-label='Cerrar detalle' onClick={onClose}>
        <CloseRounded />
      </IconButton>
    </header>
    <div className='bg-slate-50 p-4 sm:p-6'>{children}</div>
  </Drawer>
);
