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

/** Convert number to Persian text (simplified for common amounts) */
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

  return (
    <div
      className="receipt-card"
      style={{
        width: "100%",
        height: "69mm",
        fontFamily: "'Vazirmatn', 'Noto Nastaliq Urdu', 'Tahoma', sans-serif",
        color: textColor,
        direction: "rtl",
        boxSizing: "border-box",
        padding: "3mm 5mm",
        border: `2px solid ${headerColor}`,
        borderRadius: "4px",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        breakInside: "avoid",
      }}
    >
      {/* Top row: receipt number + date */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "2mm",
          fontSize: "9px",
        }}
      >
        <span>
          شماره: <strong>{toPersianDigits(receiptNumber)}</strong>
        </span>
        <span>
          تاریخ: <strong>{date}</strong>
        </span>
      </div>

      {/* Company name */}
      <div style={{ textAlign: "center", marginBottom: "1mm" }}>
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
            fontSize: "15px",
            fontWeight: "bold",
            color: headerColor,
            lineHeight: "1.3",
          }}
        >
          {companyName}
        </div>
        {companySubtitle && (
          <div style={{ fontSize: "9px", opacity: 0.7, marginTop: "1mm" }}>
            {companySubtitle}
          </div>
        )}
      </div>

      {/* رسید پرداختی badge */}
      <div style={{ textAlign: "center", margin: "2mm 0" }}>
        <span
          style={{
            display: "inline-block",
            backgroundColor: headerColor,
            color: "white",
            padding: "1.5px 12px",
            borderRadius: "3px",
            fontSize: "11px",
            fontWeight: "bold",
          }}
        >
          ( رسید پرداختی )
        </span>
      </div>

      {/* Receipt fields */}
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          gap: "3mm",
          marginTop: "2mm",
          fontSize: "10px",
        }}
      >
        {/* مبلغ به حروف */}
        <div
          style={{
            borderBottom: `1px dashed ${textColor}40`,
            paddingBottom: "2mm",
          }}
        >
          <span style={{ opacity: 0.6 }}>مبلغ به حروف: </span>
          <strong style={{ fontSize: "10px" }}>{amountWords} افغانی</strong>
        </div>

        {/* مبلغ */}
        <div
          style={{
            borderBottom: `1px dashed ${textColor}40`,
            paddingBottom: "2mm",
          }}
        >
          <span style={{ opacity: 0.6 }}>مبلغ: </span>
          <strong>{formatNum(amount)} افغانی</strong>
        </div>

        {/* از صادر کننده */}
        <div
          style={{
            borderBottom: `1px dashed ${textColor}40`,
            paddingBottom: "2mm",
          }}
        >
          <span style={{ opacity: 0.6 }}>از صادر کننده: </span>
          <strong>{customer}</strong>
        </div>

        {/* بابت */}
        <div
          style={{
            borderBottom: `1px dashed ${textColor}40`,
            paddingBottom: "2mm",
          }}
        >
          <span style={{ opacity: 0.6 }}>بابت: </span>
          <strong>{description || "پرداخت نقدی"}</strong>
        </div>

        {/* امضا */}
        <div style={{ paddingBottom: "1mm" }}>
          <span style={{ opacity: 0.6 }}>امضا: </span>
        </div>
      </div>

      {/* Footer: address & phones */}
      <div
        style={{
          borderTop: `1px solid ${textColor}30`,
          paddingTop: "2mm",
          marginTop: "auto",
          fontSize: "8px",
          textAlign: "center",
          lineHeight: "1.5",
        }}
      >
        <div style={{ marginBottom: "1mm" }}>آدرس: {address}</div>
        {allPhones && (
          <div>تلفن: {allPhones}</div>
        )}
      </div>
    </div>
  );
}
