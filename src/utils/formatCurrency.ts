export const formatINR = (amount: number | undefined | null): string => {
  const n = Number(amount) || 0;
  return (
    '₹' +
    n.toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  );
};
