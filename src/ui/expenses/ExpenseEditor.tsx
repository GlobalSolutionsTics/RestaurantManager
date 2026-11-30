import {
  Alert,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  MenuItem,
  TextField,
} from "@mui/material";
import { frequencyLabels } from "./constants";
import type { ExpenseDraft } from "./interfaces";

export function ExpenseEditor({
  draft,
  onChange,
  onSave,
  onClose,
  editing,
  busy,
  error,
  canSave,
  zeroPayroll,
}: {
  draft: ExpenseDraft;
  onChange: React.Dispatch<ExpenseDraft>;
  onSave: () => void;
  onClose: () => void;
  editing: boolean;
  busy: boolean;
  error: string;
  canSave: boolean;
  zeroPayroll: boolean;
}) {
  const fixed = draft.kind !== "variable";
  return (
    <Dialog
      open
      onClose={onClose}
      maxWidth='sm'
      fullWidth
      PaperProps={{ sx: { borderRadius: 4 } }}
      aria-labelledby='expense-editor'
    >
      <DialogTitle id='expense-editor'>
        {editing
          ? "Editar gasto"
          : fixed
            ? "Nuevo gasto fijo"
            : "Nuevo gasto variable"}
      </DialogTitle>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onSave();
        }}
      >
        <DialogContent className='space-y-4'>
          {fixed && (
            <TextField
              fullWidth
              select
              label='Tipo de gasto fijo'
              value={draft.kind}
              disabled={busy}
              onChange={(event) =>
                onChange({
                  ...draft,
                  kind: event.target.value as ExpenseDraft["kind"],
                })
              }
            >
              <MenuItem value='payroll'>Nómina</MenuItem>
              <MenuItem value='other'>Otro</MenuItem>
            </TextField>
          )}
          <TextField
            fullWidth
            required
            disabled={busy}
            label={
              draft.kind === "payroll"
                ? "Nombre del trabajador"
                : "Nombre del gasto"
            }
            inputProps={{ maxLength: 120 }}
            value={draft.name}
            onChange={(event) =>
              onChange({ ...draft, name: event.target.value })
            }
          />
          {draft.kind === "other" && (
            <TextField
              fullWidth
              required
              multiline
              minRows={2}
              label='Descripción'
              value={draft.description}
              inputProps={{ maxLength: 500 }}
              disabled={busy}
              onChange={(event) =>
                onChange({ ...draft, description: event.target.value })
              }
            />
          )}
          {draft.kind === "payroll" && (
            <FormControlLabel
              label='¿Es parte de Jóvenes Construyendo el Futuro?'
              control={
                <Checkbox
                  checked={draft.youthProgram}
                  disabled={busy}
                  onChange={(event) =>
                    onChange({ ...draft, youthProgram: event.target.checked })
                  }
                />
              }
            />
          )}
          <div className='grid gap-3 sm:grid-cols-2'>
            <TextField
              required
              type='date'
              label={fixed ? "Fecha de inicio" : "Fecha del gasto"}
              value={draft.date}
              disabled={busy}
              InputLabelProps={{ shrink: true }}
              onChange={(event) =>
                onChange({ ...draft, date: event.target.value })
              }
            />
            <TextField
              required={!zeroPayroll}
              type='number'
              label={fixed ? "Monto por periodo" : "Monto total"}
              disabled={busy || zeroPayroll}
              inputProps={{ min: 0, max: 999999999.99, step: "0.01" }}
              value={zeroPayroll ? "0" : draft.amount}
              onChange={(event) =>
                onChange({ ...draft, amount: event.target.value })
              }
            />
            {fixed && (
              <TextField
                select
                label='Frecuencia'
                value={draft.frequency}
                disabled={busy}
                onChange={(event) =>
                  onChange({
                    ...draft,
                    frequency: event.target.value as ExpenseDraft["frequency"],
                  })
                }
              >
                {Object.entries(frequencyLabels).map(([value, label]) => (
                  <MenuItem key={value} value={value}>
                    {label}
                  </MenuItem>
                ))}
              </TextField>
            )}
          </div>
          {fixed && draft.frequency === "biweekly" && (
            <p className='text-sm text-slate-600'>
              Se contabiliza el día 15 y el último día de cada mes a partir de
              la fecha de inicio.
            </p>
          )}
          {error && <Alert severity='error'>{error}</Alert>}
        </DialogContent>
        <DialogActions>
          <Button disabled={busy} onClick={onClose}>
            Cancelar
          </Button>
          <button
            type='submit'
            disabled={!canSave || busy}
            className='rounded-xl bg-blue-dark px-4 py-2 text-sm font-semibold text-white hover:bg-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-dark disabled:bg-slate-200 disabled:text-slate-600'
          >
            {busy ? "Guardando…" : "Guardar gasto"}
          </button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
