import type { StepType } from "@reactour/tour";

export { RECIPE_TOUR_COOKIE } from "@/mvvm/tours/constants";
export const recipeTourSteps: StepType[] = [
  {
    selector: "[data-recipe-tour='name']",
    content:
      "Escribe un nombre que te permita identificar la receta en el listado.",
  },
  {
    selector: "[data-recipe-tour='steps']",
    content:
      "Escribe las instrucciones en orden. Usa Agregar paso para numerarlas y elige Normal, Negrita o Cursiva para cada paso.",
  },
  {
    selector: "[data-recipe-tour='inventory']",
    content:
      "Busca y selecciona los productos que se usan en la receta. Cada opción muestra su unidad de medida.",
  },
  {
    selector: "[data-recipe-tour='save']",
    content:
      "Pulsa Guardar receta cuando hayas completado los pasos y seleccionado los productos. La receta aparecerá en el listado.",
  },
];
