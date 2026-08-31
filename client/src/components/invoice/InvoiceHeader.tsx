import type { HeaderEntry } from "./types";

interface InvoiceHeaderProps {
  companyName: string;
  companySubtitle?: string;
  entries: HeaderEntry[];
  customer: string;
  date: string;
  invoiceNumber: string;
  amount?: number;
  logo?: string;
  logoPosition?: string;
  logoAlign?: string;
  headerColor?: string;
  textColor?: string;
}

/** Convert a string of digits to Persian (Arabic-Indic) numerals */
const toPersianDigits = (str: string): string => {
  const persian: Record<string, string> = {
    "0": "۰",
    "1": "۱",
    "2": "۲",
    "3": "۳",
    "4": "۴",
    "5": "۵",
    "6": "۶",
    "7": "۷",
    "8": "۸",
    "9": "۹",
  };
  return str.replace(/[0-9]/g, (d) => persian[d] ?? d);
};

/** Format a number to Persian locale with 2 decimal places */
const formatNum = (n: number): string => {
  if (isNaN(n)) return "۰.۰۰";
  return n.toLocaleString("fa-IR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

/** Render logo image */
const LogoBlock = ({
  logo,
  position,
  align,
}: {
  logo: string;
  position: string;
  align?: string;
}) => {
  const marginBottom =
    position === "top" ? "0.75rem" : position === "center" ? "0.5rem" : "0";
  const marginTop =
    position === "bottom"
      ? "0.75rem"
      : position === "center"
        ? "0.5rem"
        : "0";
  const justifyClass =
    align === "left"
      ? "justify-end"
      : align === "right"
        ? "justify-start"
        : "justify-center";
  return (
    <div
      className={`flex ${justifyClass}`}
      style={{ marginBottom, marginTop }}
    >
      <img
        src={logo}
        alt="لوگو"
        style={{ maxHeight: "60px", maxWidth: "120px", objectFit: "contain" }}
      />
    </div>
  );
};

/**
 * Render a single header entry as a phone/info line.
 */
const EntryLine = ({
  entry,
  textColor,
}: {
  entry: HeaderEntry;
  textColor?: string;
}) => {
  return (
    <div
      className="text-[11px] leading-snug"
      style={{ color: textColor }}
    >
      {entry.label && (
        <span className="font-medium" style={{ opacity: 0.7 }}>
          {entry.label}:{" "}
        </span>
      )}
      <span className="font-bold">{toPersianDigits(entry.value)}</span>
    </div>
  );
};

export default function InvoiceHeader({
  companyName,
  companySubtitle,
  entries,
  customer,
  date,
  invoiceNumber,
  amount,
  logo,
  logoPosition = "top",
  logoAlign = "center",
  headerColor = "#cddfb8",
  textColor,
}: InvoiceHeaderProps) {
  // Split entries into right (first half) and left (second half)
  const mid = Math.ceil(entries.length / 2);
  const rightEntries = entries.slice(0, mid);
  const leftEntries = entries.slice(mid);

  return (
    <>
      {/* ── Green header block ── */}
      <div
        className="border-2 border-black"
        style={{ backgroundColor: headerColor }}
      >
        {/* Logo — top position */}
        {logo && (logoPosition === "top" || !logoPosition) && (
          <LogoBlock logo={logo} position="top" align={logoAlign} />
        )}

        {/* ── Main header row: phones-right | company-name | phones-left ── */}
        <div
          className="grid items-center"
          style={{
            gridTemplateColumns: "1fr auto 1fr",
            padding: "8px 12px",
          }}
        >
          {/* Right column — first half of entries (visual right in RTL) */}
          <div className="flex flex-col gap-0.5" style={{ textAlign: "right" }}>
            {rightEntries.map((entry, idx) => (
              <EntryLine key={`r-${idx}`} entry={entry} textColor={textColor} />
            ))}
          </div>

          {/* Center — company name + subtitle */}
          <div className="text-center px-4">
            <div
              className="text-lg font-bold leading-tight"
              style={{ color: textColor }}
            >
              {companyName}
            </div>
            {companySubtitle && (
              <div
                className="text-[11px] leading-snug mt-0.5"
                style={{ color: textColor }}
              >
                {companySubtitle}
              </div>
            )}
          </div>

          {/* Left column — second half of entries (visual left in RTL) */}
          <div className="flex flex-col gap-0.5" style={{ textAlign: "left" }}>
            {leftEntries.map((entry, idx) => (
              <EntryLine key={`l-${idx}`} entry={entry} textColor={textColor} />
            ))}
          </div>
        </div>

        {/* Logo — center position */}
        {logo && logoPosition === "center" && (
          <LogoBlock logo={logo} position="center" align={logoAlign} />
        )}

        {/* Logo — bottom position */}
        {logo && logoPosition === "bottom" && (
          <LogoBlock logo={logo} position="bottom" align={logoAlign} />
        )}
      </div>

      {/* ── Info row: customer name | invoice number + date in orange box ── */}
      <div
        className="border-x-2 border-b-2 border-black flex items-center"
        style={{ backgroundColor: "white" }}
      >
        {/* Right: "صورت حساب مشتری : [Customer Name]" */}
        <div
          className="px-4 py-1.5 text-[11px] font-medium"
          style={{ color: textColor }}
        >
          صورت حساب مشتری : <span className="font-bold">{customer}</span>
        </div>

        {/* Left: orange box with invoice number + date */}
        <div
          className="ms-auto px-4 py-1.5 text-[11px] font-bold flex items-center gap-3"
          style={{ color: textColor }}
        >
          <span>شماره فاکتور: {toPersianDigits(invoiceNumber)}</span>
          <span style={{ opacity: 0.7 }}>|</span>
          <span>تاریخ: {date}</span>
        </div>
      </div>
    </>
  );
}
