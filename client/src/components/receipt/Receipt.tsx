import type { HeaderEntry } from "../invoice/types";

/** Convert a string of digits to Persian (Arabic-Indic) numerals */
const toPersianDigits = (str: string): string => {
  const persian: Record<string, string> = {
    "0": "۰", "1": "۱", "2": "۲", "3": "۳", "4": "۴",
    "5": "۵", "6": "۶", "7": "۷", "8": "۸", "9": "۹",
  };
  return str.replace(/[0-9]/g, (d) => persian[d] ?? d);
};

/** Format number with commas */
const formatNum = (n: number): string => {
  return n.toLocaleString("fa-IR", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
};

/** Convert number to Persian text */
const numberToWords = (num: number): string => {
  if (num === 0) return "صفر";
  const ones = ["", "یک", "دو", "سه", "چهار", "پنج", "شش", "هفت", "هشت", "نه"];
  const tens = ["", "ده", "بیست", "سی", "چهل", "پنجاه", "شصت", "هفتاد", "هشتاد", "نود"];
  const hundreds = ["", "صد", "دویست", "سیصد", "چهارصد", "پانصد", "ششصد", "هفتصد", "هشتصد", "نهصد"];
  const thousands = ["", "هزار", "میلیون", "میلیارد"];

  const splitByThree = (n: number): number[] => {
    const parts: number[] = [];
    while (n > 0) {
      parts.push(n % 1000);
      n = Math.floor(n / 1000);
    }
    return parts;
  };

  const chunkToWords = (n: number): string => {
    if (n === 0) return "";
    let result = "";
    const h = Math.floor(n / 100);
    const t = Math.floor((n % 100) / 10);
    const o = n % 10;
    if (h > 0) result += hundreds[h] + " ";
    if (t > 0) result += tens[t] + " ";
    if (o > 0) result += ones[o] + " ";
    return result.trim();
  };

  const parts = splitByThree(num);
  const words: string[] = [];
  for (let i = 0; i < parts.length; i++) {
    if (parts[i] === 0) continue;
    const chunk = chunkToWords(parts[i]);
    words.unshift(chunk + (thousands[i] ? " " + thousands[i] : ""));
  }
  return words.join(" و ").trim();
};

export interface ReceiptProps {
  companyName: string;
  companySubtitle?: string;
  headerEntries: HeaderEntry[];
  receiptNumber: string;
  date: string;
  customer: string;
  amount: number;
  description: string;
  paidBy?: string;
  equivalent?: string;
  accountBalance?: number;
  remainingBalance?: number;
  address: string;
  logo?: string;
  logoAlign?: string;
  headerColor?: string;
  textColor?: string;
}

export default function Receipt({
  companyName,
  companySubtitle,
  headerEntries,
  receiptNumber,
  date,
  customer,
  amount,
  description,
  paidBy,
  equivalent,
  accountBalance,
  remainingBalance,
  address,
  logo,
  logoAlign = "center",
  headerColor = "#2563eb",
  textColor = "#1e3a5f",
}: ReceiptProps) {
  const allPhones = headerEntries
    .filter((e) => e.value?.trim())
    .map((e) => toPersianDigits(e.value))
    .join(" - ");

  const amountWords = numberToWords(amount);

  // Dot fill spacer that expands to fill remaining line space
  const dotFill = (key?: string) => (
    <span
      key={key}
      style={{
        flex: 1,
        borderBottom: `1px dotted ${textColor}60`,
        margin: "0 2mm",
        minWidth: "8mm",
      }}
    />
  );

  return (
    <div
      className="receipt-card"
      style={{
        width: "100%",
        fontFamily: "'Vazirmatn', 'Noto Nastaliq Urdu', 'Tahoma', sans-serif",
        color: textColor,
        direction: "rtl",
        boxSizing: "border-box",
        padding: "3mm 5mm",
        border: `2px solid ${headerColor}`,
        borderRadius: "4px",
        display: "flex",
        flexDirection: "column",
        breakInside: "avoid",
      }}
    >
      {/* Company name row: date | company name | receipt number */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "1mm",
        }}
      >
        {/* Date — left visually */}
        <div style={{ fontSize: "11px", textAlign: "right" }}>
          تاریخ: <strong>{date}</strong>
        </div>

        {/* Company name — center */}
        <div style={{ flex: 1, textAlign: "center" }}>
          {logo && (
            <div
              style={{
                display: "flex",
                justifyContent: logoAlign === "left" ? "flex-end" : logoAlign === "right" ? "flex-start" : "center",
                marginBottom: "1mm",
              }}
            >
              <img
                src={logo}
                alt="لوگو"
                style={{ maxHeight: "28px", maxWidth: "60px", objectFit: "contain" }}
              />
            </div>
          )}
          <div
            style={{
              fontSize: "17px",
              fontWeight: "bold",
              color: "#60a5fa",
              lineHeight: "1.3",
            }}
          >
            {companyName}
          </div>
          {companySubtitle && (
            <div style={{ fontSize: "11px", opacity: 0.7, marginTop: "1mm" }}>
              {companySubtitle}
            </div>
          )}
        </div>

        {/* Receipt number — right visually */}
        <div style={{ fontSize: "11px", textAlign: "left" }}>
          شماره: <strong>{toPersianDigits(receiptNumber)}</strong>
        </div>
      </div>

      {/* رسید پرداختی badge */}
      <div style={{ textAlign: "center", margin: "3mm 0" }}>
        <span
          style={{
            display: "inline-block",
            backgroundColor: "#60a5fa",
            color: "white",
            padding: "1.5px 12px",
            borderRadius: "3px",
            fontSize: "13px",
            fontWeight: "bold",
          }}
        >
          ( رسید پرداختی )
        </span>
      </div>

      {/* Receipt fields — paragraph style with auto-filling dots */}
      <div
        style={{
          flex: 1,
          fontSize: "12px",
          lineHeight: "2.4",
        }}
      >
        {/* Bordered section: lines 1-3 */}
        <div style={{ border: "0.5px solid #60a5fa", borderRadius: "4px", padding: "2mm" }}>
          {/* Line 1: customer ... amount number ... amount words */}
          <div style={{ display: "flex", alignItems: "baseline" }}>
          <span>از محترم: {customer}</span>
          {dotFill("d1")}
          <span>مبلغ به عدد: {formatNum(amount)} دالر</span>
          {dotFill("d2")}
          <span>مبلغ به حروف: {amountWords} دالر</span>
        </div>

          {/* Line 2: via ... received */}
          <div style={{ display: "flex", alignItems: "baseline" }}>
            <span>توسط: {paidBy || "خودش"}</span>
            {dotFill("d3")}
            <span>دریافت شد صححت است</span>
          </div>

          {/* Line 3: equivalent + remaining balance */}
          {(equivalent || remainingBalance != null) && (
            <div style={{ display: "flex", alignItems: "baseline", justifyContent: "flex-start" }}>
              {equivalent && <span>معادل: {equivalent}</span>}
              {equivalent && remainingBalance != null && (
                <span style={{ width: "50%", borderBottom: `1px dotted ${textColor}60`, margin: "0 2mm" }} />
              )}
              {remainingBalance != null && <span>مانده: {formatNum(remainingBalance)} دالر</span>}
            </div>
          )}
        </div>

        {/* Line: address */}
        <div style={{ textAlign: "right" }}>
          <span>آدرس: {address}</span>
        </div>

        {/* Line: contacts + note + stamp centered on note */}
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
          <span>تماسها: {allPhones}</span>
          <span style={{ position: "relative", display: "inline-block", fontSize: "12px" }}>
            <span style={{ position: "absolute", left: "50%", bottom: "100%", transform: "translateX(-50%)", fontSize: "13px", fontWeight: "bold", whiteSpace: "nowrap" }}>مهر امضا</span>
            نوت: بدون مهر و امضای اعتباری ندارد
          </span>
        </div>
      </div>
    </div>
  );
}
