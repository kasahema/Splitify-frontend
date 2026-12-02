
export const paiseToRupees = (paise: number): number => {
  return paise / 100;
};

export const rupeesToPaise = (rupees: number): number => {
  return Math.round(rupees * 100);
};

export const formatCurrency = (
  amount: string,
  currency: string = "INR"
): string => {
  const value = Number(amount);

  if (!Number.isFinite(value)) {
    return `${currency} ${amount}`;
  }

  const convertedAmount = currency === "INR" ? paiseToRupees(value) : value;

  return new Intl.NumberFormat(
    currency === "INR" ? "en-IN" : "en-US",
    {
      style: "currency",
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }
  ).format(convertedAmount);
};
