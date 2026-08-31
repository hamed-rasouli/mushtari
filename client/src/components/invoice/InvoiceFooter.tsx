interface InvoiceFooterProps {
  address: string;
  /** Current page number (1-based) */
  pageNumber?: number;
  /** Total number of pages */
  totalPages?: number;
  /** Text color */
  textColor?: string;
  /** Note number (شماره نوت) */
  noteNumber?: string;
}

export default function InvoiceFooter({
  address,
  pageNumber,
  totalPages,
  textColor,
  noteNumber,
}: InvoiceFooterProps) {
  return (
    <div
      className="text-center mt-3 pt-2 text-[12px] leading-relaxed px-4"
      style={{ color: textColor }}
    >
      <p>آدرس: {address}</p>
      {noteNumber && (
        <p className="mt-1">
          نوت: {noteNumber}
        </p>
      )}
      {pageNumber !== undefined && totalPages !== undefined && (
        <p
          className="mt-1 text-[11px]"
          style={{ color: textColor, opacity: 0.6 }}
        >
          صفحه {pageNumber} از {totalPages}
        </p>
      )}
    </div>
  );
}
