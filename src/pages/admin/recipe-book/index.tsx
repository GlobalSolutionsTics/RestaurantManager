import Head from "next/head";
import { useRouter } from "next/router";
import { Add, MenuBook } from "@mui/icons-material";
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
} from "@mui/material";
import { PageHeader } from "@/components/PageHeader";
import { RecipeTour, RecipeTourHelp } from "@/tour/admin/recipe-book";
import { RecipeEditor } from "@/ui/recipe-book/RecipeEditor";
import { recipeCard, stepStyles } from "@/ui/recipe-book/constants";
import { useRecipeBook } from "@/ui/recipe-book/hooks/useRecipeBook";
import { ADMIN } from "@/utils/users";
import MenuAdmin from "@/components/admin/menu";
import ProtectPage from "../components/protectPage";

export default function RecipeBookPage() {
  const router = useRouter();
  const book = useRecipeBook();

  return (
    <ProtectPage push={router.push} requiredProfiles={ADMIN}>
      <Head>
        <title>Recetario | Administración</title>
      </Head>
      <div className='flex min-h-screen bg-slate-100'>
        <MenuAdmin basePath={router.pathname} router={router} />
        <main className='min-w-0 flex-1 px-3 py-5 text-slate-900 sm:px-8 lg:py-10'>
          <RecipeTour>
            <div className='mx-auto max-w-6xl space-y-6'>
              <PageHeader
                title='Recetario'
                icon={<MenuBook />}
                description='Organiza la preparación de tus recetas y vincula los productos del inventario.'
                actions={
                  <RecipeTourHelp
                    editorOpen={Boolean(book.draft)}
                    onOpenEditor={book.openEditor}
                    disabled={
                      book.loading || book.busy || Boolean(book.deleting)
                    }
                  />
                }
              />
              {book.error && !book.deleting && (
                <Alert
                  severity='error'
                  action={
                    book.draft ? undefined : (
                      <Button onClick={book.load}>Actualizar listado</Button>
                    )
                  }
                >
                  {book.error}
                </Alert>
              )}
              {book.draft ? (
                <RecipeEditor
                  draft={book.draft}
                  inventory={book.inventory}
                  inventoryLoading={book.inventoryLoading}
                  inventoryError={book.inventoryError}
                  busy={book.busy}
                  editing={book.editing}
                  onChange={book.setDraft}
                  onReloadInventory={book.loadInventory}
                  onCancel={() => book.setDraft(null)}
                  onSave={book.save}
                />
              ) : (
                <section
                  className={recipeCard}
                  aria-labelledby='recipe-list-title'
                >
                  <div className='flex flex-wrap items-center justify-between gap-3'>
                    <h2
                      id='recipe-list-title'
                      className='text-xl font-semibold'
                    >
                      Recetas guardadas
                    </h2>
                    <button
                      type='button'
                      disabled={book.loading}
                      onClick={() => book.openEditor()}
                      className='flex items-center gap-2 rounded-xl bg-blue-dark px-4 py-2 font-semibold text-white hover:bg-slate-900 disabled:opacity-50'
                    >
                      <Add fontSize='small' /> Nueva receta
                    </button>
                  </div>
                  {book.loading && <p role='status'>Cargando recetas…</p>}
                  {!book.loading && !book.error && !book.recipes.length && (
                    <p className='text-slate-600'>
                      Aún no hay recetas guardadas.
                    </p>
                  )}
                  <ul className='divide-y divide-slate-200'>
                    {[...book.recipes]
                      .sort((a, b) => a.name.localeCompare(b.name, "es"))
                      .map((recipe) => (
                        <li key={recipe.id} className='space-y-2 py-3'>
                          <div className='flex flex-wrap items-center justify-between gap-2'>
                            <details className='min-w-0 flex-1 basis-48'>
                              <summary className='cursor-pointer break-words font-semibold'>
                                {recipe.name}
                              </summary>
                              <ol className='list-decimal space-y-1 py-2 pl-6'>
                                {recipe.steps.map((step, index) => (
                                  <li
                                    key={index}
                                    className={`whitespace-pre-wrap break-words ${
                                      stepStyles[step.format]
                                    }`}
                                  >
                                    {step.text}
                                  </li>
                                ))}
                              </ol>
                              <p className='break-words text-sm text-slate-600'>
                                {recipe.ingredients
                                  .map(
                                    ({ name, measurement }) =>
                                      `${name} (${measurement})`,
                                  )
                                  .join(", ")}
                              </p>
                            </details>
                            <div className='flex flex-wrap gap-1'>
                              <Button
                                aria-label={`Editar ${recipe.name}`}
                                onClick={() => book.openEditor(recipe)}
                              >
                                Editar
                              </Button>
                              <Button
                                color='error'
                                aria-label={`Eliminar ${recipe.name}`}
                                onClick={() => book.setDeleting(recipe)}
                              >
                                Eliminar
                              </Button>
                            </div>
                          </div>
                        </li>
                      ))}
                  </ul>
                </section>
              )}
              <Dialog
                open={Boolean(book.deleting)}
                onClose={() => {
                  if (!book.busy) book.setDeleting(null);
                }}
                aria-labelledby='recipe-delete-title'
              >
                <DialogTitle id='recipe-delete-title'>
                  Eliminar receta
                </DialogTitle>
                <DialogContent className='space-y-3'>
                  <p>¿Quieres eliminar «{book.deleting?.name}»?</p>
                  {book.error && <Alert severity='error'>{book.error}</Alert>}
                </DialogContent>
                <DialogActions>
                  <Button
                    disabled={book.busy}
                    onClick={() => book.setDeleting(null)}
                  >
                    Cancelar
                  </Button>
                  <Button
                    disabled={book.busy}
                    color='error'
                    onClick={book.remove}
                  >
                    {book.busy ? "Eliminando…" : "Eliminar receta"}
                  </Button>
                </DialogActions>
              </Dialog>
            </div>
          </RecipeTour>
        </main>
      </div>
    </ProtectPage>
  );
}
