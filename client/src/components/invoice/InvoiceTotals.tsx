interface InvoiceTotalsProps {
  /** Sum of all line item amounts */
  total: number;
  /** Customer's previous debt balance */
  previousDebt: number;
  /** Grand total (total + previousDebt) — computed if not provided */
  grandTotal?: number;
  /** Amount paid in this transaction */
  paid: number;
  /** Remaining balance (grandTotal - paid) — computed if not provided */
  remaining?: number;
  /** Text color */
  textColor?: string;
}

/** Format a number to Persian locale with 2 decimal places */
const formatNum = (n: number): string => {
  if (isNaN(n)) return "۰.۰۰";
  return n.toLocaleString("fa-IR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

interface TotalRowProps {
  label: string;
  value: number;
  isBold?: boolean;
  isNegative?: boolean;
  isLarge?: boolean;
  showBorder?: boolean;
  textColor?: string;
  /** Show a dollar sign prefix in the value field */
  showDollar?: boolean;
}

function TotalRow({
  label,
  value,
  isBold = false,
  isNegative = false,
  isLarge = false,
  showBorder = true,
  textColor = "#1f2937",
  showDollar = true,
}: TotalRowProps & { textColor?: string }) {
  return (
    <div
      className={`flex items-center ${
        isLarge ? "py-3" : "py-[8px]"
      } ${showBorder ? "border-b border-black" : ""}`}
    >
      {/* Right side: label */}
      <div
        className={`px-4 ${
          isLarge ? "text-base" : "text-[13px]"
        } ${isBold ? "font-bold" : "font-medium"}`}
        style={{
          color: textColor,
          flex: "0 0 auto",
          textAlign: "right",
        }}
      >
        {label}
      </div>

      {/* Left side: value field */}
      <div
        className={`flex-1 flex items-center justify-end px-4 ${
          isLarge ? "text-base" : "text-[13px]"
        } ${isBold ? "font-bold" : ""}`}
        style={{
          direction: "ltr",
          color: isNegative ? "#dc2626" : textColor,
          fontWeight: isNegative ? 700 : isBold ? 700 : undefined,
        }}
      >
        {showDollar && (
          <span className="mr-2" style={{ opacity: 0.5 }}>
            $
          </span>
        )}
        <span>{formatNum(value)}</span>
      </div>
    </div>
  );
}

export default function InvoiceTotals({
  total,
  previousDebt,
  grandTotal: grandTotalProp,
  paid,
  remaining: remainingProp,
  textColor,
}: InvoiceTotalsProps) {
  const grandTotal = grandTotalProp ?? total + previousDebt;
  const remaining = remainingProp ?? grandTotal - paid;

  return (
    <div className="border-2 border-black border-t-0">
      {/* Total */}
      <TotalRow
        label="مجموع"
        value={total}
        textColor={textColor}
        showDollar={false}
      />

      {/* Previous Debt */}
      <TotalRow
        label="بدهی قبل"
        value={previousDebt}
        isNegative={previousDebt > 0}
        textColor={textColor}
        showDollar={false}
      />

      {/* Grand Total */}
      <TotalRow
        label="مجموع کل"
        value={grandTotal}
        isBold
        textColor={textColor}
        showDollar={false}
      />

      {/* Paid */}
      <TotalRow
        label="پرداخت"
        value={paid}
        isNegative={false}
        textColor={textColor}
        showDollar={false}
      />

      {/* Remaining */}
      <TotalRow
        label={remaining <= 0 ? "تسویه" : "باقی مانده"}
        value={remaining <= 0 ? 0 : remaining}
        isBold
        isLarge
        showBorder={false}
        isNegative={remaining > 0}
        textColor={textColor}
        showDollar={false}
      />
    </div>
  );
}
