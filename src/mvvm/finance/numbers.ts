export const toNumber = (value: number | string | undefined) => {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
};
