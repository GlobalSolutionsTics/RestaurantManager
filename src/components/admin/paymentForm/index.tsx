import type { Props } from "./types";
import { TextField } from "@mui/material";
import { useEffect } from "react";
import { usePaymentForm } from "./hook/usePaymentForm";

export const PaymentForm = ({ total, paymentInfo, onChange }: Props) => {
  const {
    CAMBIO_FORMAT,
    RESTA_PAGAR_FORMAT,
    SUBTOTAL_FORMAT,
    TOTAL_PROPINE,
    IS_PAYMENT_INCOMPLETE,
    TOTAL_PAGADO_FORMAT,
    paymentObj,
    valuesForm,
    onlyShow,
    handleChangeFrom,
  } = usePaymentForm(total, paymentInfo);

  const { cortesia, discount, efective, propina, tdc, tdd, vales } = valuesForm;

  useEffect(() => {
    onChange(paymentObj);
  }, [onChange, paymentObj]);

  return (
    <div className='grid gap-3 sm:grid-cols-2'>
      <TextField
        label='Subtotal'
        size='small'
        fullWidth
        value={SUBTOTAL_FORMAT}
        disabled
      />
      <TextField
        label='Propina'
        name='propina'
        size='small'
        fullWidth
        type='number'
        value={propina}
        onChange={handleChangeFrom}
        disabled={onlyShow}
      />
      <TextField
        label='Pago en efectivo'
        size='small'
        fullWidth
        name='efective'
        type='number'
        value={efective}
        onChange={handleChangeFrom}
        disabled={onlyShow}
      />
      <TextField
        label='Pago con tarjeta de crédito'
        size='small'
        fullWidth
        value={tdc}
        name='tdc'
        type='number'
        onChange={handleChangeFrom}
        disabled={onlyShow}
      />
      <TextField
        label='Pago con tarjeta de debito'
        size='small'
        fullWidth
        value={tdd}
        name='tdd'
        type='number'
        onChange={handleChangeFrom}
        disabled={onlyShow}
      />
      <TextField
        label='Pago con vales'
        size='small'
        fullWidth
        value={vales}
        name='vales'
        type='number'
        onChange={handleChangeFrom}
        disabled={onlyShow}
      />
      <TextField
        label='Cortesia'
        size='small'
        fullWidth
        value={cortesia}
        name='cortesia'
        type='number'
        onChange={handleChangeFrom}
        disabled={onlyShow}
      />
      <TextField
        label='Descuento'
        size='small'
        fullWidth
        value={discount}
        name='discount'
        type='number'
        onChange={handleChangeFrom}
        disabled={onlyShow}
      />
      <TextField
        label='Total a pagar'
        size='small'
        fullWidth
        value={TOTAL_PROPINE}
        disabled
      />
      <TextField
        label='Total pagado'
        size='small'
        fullWidth
        value={TOTAL_PAGADO_FORMAT}
        disabled
      />
      <TextField
        label='Resta por pagar'
        size='small'
        fullWidth
        value={RESTA_PAGAR_FORMAT}
        disabled
        error={IS_PAYMENT_INCOMPLETE}
      />
      <TextField
        label='Cambio'
        size='small'
        fullWidth
        value={CAMBIO_FORMAT}
        disabled
      />
    </div>
  );
};
