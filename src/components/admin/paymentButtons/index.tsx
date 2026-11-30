import {
  Alert,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
} from "@mui/material";
import {
  PersonOutline,
  PrintOutlined,
  SaveOutlined,
} from "@mui/icons-material";
import { useState } from "react";
import { primaryButton, secondaryButton } from "@/ui/adminOrders/constants";
import type { Props } from "./types";

export function PaymentButtons({
  disabledSave,
  disabledPrint,
  onAddClient,
  onPrint,
  onSave,
  saving,
}: Props) {
  const [show, setShow] = useState(false);
  const [failed, setFailed] = useState(false);

  async function save() {
    setFailed(false);
    if (await onSave()) setShow(false);
    else setFailed(true);
  }

  return (
    <>
      <div className='flex flex-wrap gap-2'>
        <button
          type='button'
          className={primaryButton}
          disabled={disabledSave || saving}
          onClick={() => {
            setFailed(false);
            setShow(true);
          }}
        >
          <SaveOutlined fontSize='small' /> Guardar pago
        </button>
        <button type='button' onClick={onAddClient} className={secondaryButton}>
          <PersonOutline fontSize='small' /> Cliente
        </button>
        <button
          type='button'
          disabled={disabledPrint}
          onClick={onPrint}
          className={secondaryButton}
        >
          <PrintOutlined fontSize='small' /> Imprimir
        </button>
      </div>
      <Dialog
        open={show}
        onClose={() => {
          if (!saving) setShow(false);
        }}
        aria-labelledby='payment-confirmation'
        fullWidth
        maxWidth='xs'
        PaperProps={{ sx: { borderRadius: 4 } }}
      >
        <DialogTitle id='payment-confirmation'>¿Guardar el pago?</DialogTitle>
        <DialogContent dividers>
          <p>Los datos de pago quedarán registrados en la orden.</p>
          {failed && (
            <Alert className='mt-3' severity='error'>
              No se pudo guardar el pago. Vuelve a intentarlo.
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <button
            type='button'
            className={secondaryButton}
            disabled={saving}
            onClick={() => setShow(false)}
          >
            Volver
          </button>
          <button
            type='button'
            className={primaryButton}
            disabled={disabledSave || saving}
            onClick={() => void save()}
          >
            {saving ? "Guardando…" : "Confirmar pago"}
          </button>
        </DialogActions>
      </Dialog>
    </>
  );
}
