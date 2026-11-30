import {
  Alert,
  Autocomplete,
  Button,
  MenuItem,
  TextField,
} from "@mui/material";
import type { RecipeStep } from "@/mvvm/recipe-book/domain";
import { recipeCard, stepStyles } from "./constants";
import type { RecipeEditorProps } from "./interfaces";

export function RecipeEditor({
  draft,
  inventory,
  inventoryLoading,
  inventoryError,
  busy,
  editing,
  onChange,
  onReloadInventory,
  onCancel,
  onSave,
}: RecipeEditorProps) {
  const options = [
    ...inventory,
    ...draft.ingredients.filter(
      ({ id }) => !inventory.some((product) => product.id === id),
    ),
  ];

  function updateStep(index: number, values: Partial<RecipeStep>) {
    onChange({
      ...draft,
      steps: draft.steps.map((step, position) =>
        position === index ? { ...step, ...values } : step,
      ),
    });
  }

  return (
    <form
      className='space-y-4'
      onSubmit={(event) => {
        event.preventDefault();
        onSave();
      }}
    >
      <h2 className='text-xl font-semibold'>
        {editing ? "Editar receta" : "Nueva receta"}
      </h2>
      <div className='grid items-start gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]'>
        <section className={recipeCard} aria-label='Preparación'>
          <div data-recipe-tour='name'>
            <TextField
              required
              fullWidth
              disabled={busy}
              label='Nombre de la receta'
              value={draft.name}
              inputProps={{ maxLength: 120 }}
              onChange={(event) =>
                onChange({ ...draft, name: event.target.value })
              }
            />
          </div>
          <div data-recipe-tour='steps' className='space-y-3'>
            <h3 className='font-semibold'>Pasos de preparación</h3>
            <ol className='list-decimal space-y-4 pl-6'>
              {draft.steps.map((step, index) => (
                <li key={index} className='space-y-2 pl-1'>
                  <TextField
                    required
                    fullWidth
                    multiline
                    minRows={2}
                    disabled={busy}
                    label={`Paso ${index + 1}`}
                    value={step.text}
                    inputProps={{
                      maxLength: 2000,
                      className: stepStyles[step.format],
                    }}
                    onChange={(event) =>
                      updateStep(index, { text: event.target.value })
                    }
                  />
                  <div className='flex flex-wrap items-center gap-2'>
                    <TextField
                      select
                      size='small'
                      disabled={busy}
                      label={`Formato del paso ${index + 1}`}
                      value={step.format}
                      onChange={(event) =>
                        updateStep(index, {
                          format: event.target.value as RecipeStep["format"],
                        })
                      }
                    >
                      <MenuItem value='normal'>Normal</MenuItem>
                      <MenuItem value='bold'>Negrita</MenuItem>
                      <MenuItem value='italic'>Cursiva</MenuItem>
                    </TextField>
                    <Button
                      type='button'
                      color='error'
                      disabled={busy || draft.steps.length === 1}
                      onClick={() =>
                        onChange({
                          ...draft,
                          steps: draft.steps.filter(
                            (_, position) => position !== index,
                          ),
                        })
                      }
                    >
                      Quitar paso {index + 1}
                    </Button>
                  </div>
                </li>
              ))}
            </ol>
            <Button
              type='button'
              variant='outlined'
              disabled={busy || draft.steps.length >= 50}
              onClick={() =>
                onChange({
                  ...draft,
                  steps: [...draft.steps, { text: "", format: "normal" }],
                })
              }
            >
              Agregar paso
            </Button>
          </div>
        </section>
        <section
          className={recipeCard}
          data-recipe-tour='inventory'
          aria-labelledby='recipe-ingredients'
        >
          <h3 id='recipe-ingredients' className='font-semibold'>
            Productos de inventario
          </h3>
          {inventoryError && (
            <Alert
              severity='error'
              action={<Button onClick={onReloadInventory}>Reintentar</Button>}
            >
              {inventoryError}
            </Alert>
          )}
          <Autocomplete
            multiple
            filterSelectedOptions
            options={options}
            value={draft.ingredients}
            disabled={busy || inventoryLoading}
            loading={inventoryLoading}
            loadingText='Cargando productos…'
            noOptionsText='No hay productos disponibles'
            getOptionLabel={(item) => `${item.name} (${item.measurement})`}
            getOptionKey={(item) => item.id}
            isOptionEqualToValue={(option, value) => option.id === value.id}
            onChange={(_, ingredients) => onChange({ ...draft, ingredients })}
            getOptionDisabled={() => draft.ingredients.length >= 100}
            renderInput={(params) => (
              <TextField {...params} label='Buscar productos' />
            )}
          />
        </section>
      </div>
      <div data-recipe-tour='save' className='flex flex-wrap justify-end gap-2'>
        <Button type='button' disabled={busy} onClick={onCancel}>
          Cancelar
        </Button>
        <button
          type='submit'
          disabled={
            busy ||
            inventoryLoading ||
            !draft.name.trim() ||
            draft.steps.some(({ text }) => !text.trim()) ||
            !draft.ingredients.length
          }
          className='rounded-xl bg-blue-dark px-4 py-2 font-semibold text-white hover:bg-slate-900 disabled:bg-slate-200 disabled:text-slate-600'
        >
          {busy ? "Guardando…" : "Guardar receta"}
        </button>
      </div>
    </form>
  );
}
