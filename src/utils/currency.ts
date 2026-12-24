export function toPesewas(amount: number): number {
  return Math.round(amount * 100);
}

export function toCedis(amount: number): number {
  return amount / 100;
}

export function parseCedisInput(value: string): number {
  const trimmedValue = value.trim();
  if (!/^-?\d+(\.\d{1,2})?$/.test(trimmedValue)) {
    throw new Error("Enter an amount with up to two decimal places.");
  }

  const cedis = Number(trimmedValue);
  const pesewas = toPesewas(cedis);
  if (!Number.isFinite(cedis) || !Number.isSafeInteger(pesewas)) {
    throw new Error("Enter a valid amount.");
  }

  return pesewas;
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-GH", {
    style: "currency",
    currency: "GHS",
  }).format(toCedis(amount));
}