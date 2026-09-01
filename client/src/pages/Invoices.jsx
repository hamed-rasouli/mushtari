import { useState, useEffect, Fragment } from "react";
import { createPortal } from "react-dom";
import {
  Search,
  Printer,
  Trash2,
  ChevronDown,
  ChevronUp,
  Loader2,
} from "lucide-react";
import PopupMessage from "../components/PopupMessage";
import { Invoice } from "../components/invoice";
import { invoicesApi, apiRequest } from "../services/api/index";
import useInvoiceSettings from "../hooks/useInvoiceSettings";
import { toShamsi, todayShamsi } from "../utils/shamsiDate";

const formatNumber = (num) => {
  const n = parseFloat(String(num).replace(/,/g, "")) || 0;
  return n.toLocaleString("fa-IR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

export default function Invoices() {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedId, setExpandedId] = useState(null);
  const [printData, setPrintData] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState(null);

  const { settings: invoiceSettings } = useInvoiceSettings();

  const fetchInvoices = async () => {
    setLoading(true);
    setError(null);
    const result = await apiRequest(() => invoicesApi.getAll());
    console.log("Invoices API result:", result);
    if (result.success) {
      setInvoices(Array.isArray(result.data) ? result.data : []);
    } else {
      setError(result.error || "خطا در دریافت فاکتورها");
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchInvoices();
  }, []);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const result = await apiRequest(() => invoicesApi.delete(deleteTarget._id));
      if (result.success) {
        setInvoices((prev) => prev.filter((inv) => inv._id !== deleteTarget._id));
      }
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  };

  const handlePrint = (inv) => {
    const items = (inv.items || []).map((item) => {
      const kilo = item.kilo || 0;
      const count = item.count || 0;
      const price = item.unitPrice || 0;
      const qty = kilo > 0 ? kilo : count;
      return {
        description: item.description,
        count,
        kilo,
        unit: item.unit || "کیلو",
        price,
        amount: qty * price,
      };
    });

    const subtotal = items.reduce((sum, item) => sum + item.amount, 0);
    const discount = inv.discount || 0;
    const paid = inv.paidAmount || 0;
    const previousDebt = inv.customer?.accountBalance || 0;

    const data = {
      companyName: invoiceSettings.companyName,
      companySubtitle: invoiceSettings.companySubtitle,
      headerEntries: invoiceSettings.headerEntries,
      customer: inv.customer?.fullName || "نامشخص",
      date: toShamsi(inv.date) || todayShamsi(),
      invoiceNumber: inv.invoiceNumber || "______",
      previousDebt,
      paid,
      amount: subtotal - discount,
      items,
      address: invoiceSettings.address,
      noteNumber: invoiceSettings.noteNumber,
      logo: invoiceSettings.logo,
      logoPosition: invoiceSettings.logoPosition,
      logoAlign: invoiceSettings.logoAlign,
      headerColor: invoiceSettings.headerColor,
      backgroundColor: invoiceSettings.backgroundColor,
      textColor: invoiceSettings.textColor,
    };

    // Render hidden invoice, then trigger print
    setPrintData(data);
  };

  // When printData is set, render the hidden invoice and auto-print
  useEffect(() => {
    if (!printData) return;
    const originalTitle = document.title;
    const favicon = document.querySelector('link[rel="icon"]');
    const originalFaviconHref = favicon?.getAttribute("href");
    if (favicon) favicon.setAttribute("href", "data:,");
    document.title = "";
    const timer = setTimeout(() => {
      window.print();
      setTimeout(() => {
        document.title = originalTitle;
        if (favicon && originalFaviconHref) favicon.setAttribute("href", originalFaviconHref);
        setPrintData(null);
      }, 200);
    }, 100);
    return () => clearTimeout(timer);
  }, [printData]);

  const filteredInvoices = invoices.filter((inv) => {
    const matchesSearch =
      (inv.customer?.fullName || "")
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      (inv.invoiceNumber || "").toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  const totalAmount = invoices.reduce((sum, i) => sum + (i.amount || 0), 0);

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
          <p className="text-sm text-gray-500">در حال بارگذاری...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 max-md:p-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">فاکتورها</h1>
          <p className="text-gray-500 mt-1">مدیریت صورتحساب و پرداخت‌ها</p>
        </div>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
          خطا: {error}
        </div>
      )}

      {/* Search + Stats */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 min-w-0">
          <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="جستجوی فاکتورها..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full ps-10 pe-4 py-3 bg-white rounded-xl shadow-sm border border-gray-100 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
          />
        </div>
        <div className="bg-white rounded-xl shadow-sm px-4 py-3 border border-gray-100 flex items-center gap-4 shrink-0">
          <span className="text-gray-500 text-sm">کل: <span className="font-bold text-gray-900">{invoices.length}</span></span>
          <span className="text-gray-300">|</span>
          <span className="text-gray-500 text-sm">مجموع: <span className="font-bold text-gray-900">{totalAmount.toLocaleString("fa-IR")} افغانی</span></span>
        </div>
      </div>

      {/* Invoices Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase tracking-wider">
                  فاکتور
                </th>
                <th className="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase tracking-wider">
                  مشتری
                </th>
                <th className="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase tracking-wider">
                  اجناس
                </th>
                <th className="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase tracking-wider">
                  مبلغ
                </th>
                <th className="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase tracking-wider">
                  تاریخ
                </th>
                <th className="px-6 py-3 text-end text-xs font-medium text-gray-500 uppercase tracking-wider">
                  عملیات
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredInvoices.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-10 text-gray-500">
                    فاکتوری یافت نشد
                  </td>
                </tr>
              ) : (
                filteredInvoices.map((inv) => {
                  const isExpanded = expandedId === inv._id;
                  const itemCount = inv.items?.length || 0;
                  const subtotal = (inv.items || []).reduce((sum, item) => {
                    const kilo = item.kilo || 0;
                    const count = item.count || 0;
                    const qty = kilo > 0 ? kilo : count;
                    return sum + qty * (item.unitPrice || 0);
                  }, 0);
                  const discount = inv.discount || 0;
                  const paid = inv.paidAmount || 0;
                  const remaining = subtotal - discount - paid;

                  return (
                    <Fragment key={inv._id}>
                      <tr className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {inv.invoiceNumber}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                          {inv.customer?.fullName || "نامشخص"}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                          <button
                            onClick={() => setExpandedId(isExpanded ? null : inv._id)}
                            className="flex items-center gap-1 text-indigo-600 hover:text-indigo-800"
                          >
                            {itemCount} قلم
                            {isExpanded ? (
                              <ChevronUp className="w-4 h-4" />
                            ) : (
                              <ChevronDown className="w-4 h-4" />
                            )}
                          </button>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {formatNumber(subtotal - discount)} افغانی
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {toShamsi(inv.date)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-end">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => handlePrint(inv)}
                              className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
                              title="چاپ"
                            >
                              <Printer className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setDeleteTarget(inv)}
                              className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                              title="حذف"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>

                      {/* Expanded items row */}
                      {isExpanded && (
                        <tr>
                          <td colSpan={6} className="px-6 py-4 bg-gray-50">
                            <div className="space-y-3">
                              {/* Items table */}
                              <table className="w-full text-sm">
                                <thead>
                                  <tr className="text-gray-500 text-xs">
                                    <th className="text-start py-1 px-2">شرح</th>
                                    <th className="text-start py-1 px-2">تعداد</th>
                                    <th className="text-start py-1 px-2">کیلو</th>
                                    <th className="text-start py-1 px-2">واحد</th>
                                    <th className="text-start py-1 px-2">قیمت واحد</th>
                                    <th className="text-start py-1 px-2">جمع</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {(inv.items || []).map((item, idx) => {
                                    const kilo = item.kilo || 0;
                                    const count = item.count || 0;
                                    const qty = kilo > 0 ? kilo : count;
                                    return (
                                      <tr key={idx} className="border-t border-gray-200">
                                        <td className="py-1 px-2 text-gray-900">{item.description}</td>
                                        <td className="py-1 px-2 text-gray-600">{count || "-"}</td>
                                        <td className="py-1 px-2 text-gray-600">{kilo || "-"}</td>
                                        <td className="py-1 px-2 text-gray-600">{item.unit || "کیلو"}</td>
                                        <td className="py-1 px-2 text-gray-600">{formatNumber(item.unitPrice)}</td>
                                        <td className="py-1 px-2 font-medium text-gray-900">{formatNumber(qty * (item.unitPrice || 0))}</td>
                                      </tr>
                                    );
                                  })}
                                </tbody>
                              </table>

                              {/* Summary */}
                              <div className="flex flex-wrap gap-4 text-sm border-t border-gray-200 pt-2">
                                <div>
                                  <span className="text-gray-500">جمع:</span>{" "}
                                  <span className="font-medium">{formatNumber(subtotal)}</span>
                                </div>
                                {discount > 0 && (
                                  <div>
                                    <span className="text-gray-500">تخفیف:</span>{" "}
                                    <span className="font-medium text-red-600">-{formatNumber(discount)}</span>
                                  </div>
                                )}
                                {paid > 0 && (
                                  <div>
                                    <span className="text-gray-500">پرداخت:</span>{" "}
                                    <span className="font-medium text-green-600">{formatNumber(paid)}</span>
                                  </div>
                                )}
                                <div>
                                  <span className="text-gray-500">باقیمانده:</span>{" "}
                                  <span className={`font-medium ${remaining > 0 ? "text-red-600" : "text-green-600"}`}>
                                    {formatNumber(remaining)}
                                  </span>
                                </div>
                              </div>

                              {/* Notes */}
                              {inv.description && (
                                <p className="text-sm text-gray-500 border-t border-gray-200 pt-2">
                                  توضیحات: {inv.description}
                                </p>
                              )}
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete Confirmation */}
      <PopupMessage
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="حذف فاکتور"
        message={`آیا از حذف فاکتور ${deleteTarget?.invoiceNumber} اطمینان دارید؟`}
        type="warning"
        primaryAction={handleDelete}
        primaryLabel={deleting ? "در حال حذف..." : "حذف"}
        isLoading={deleting}
      />

      {/* Hidden print-only invoice — portal to body for CSS print rules */}
      {printData && createPortal(
        <div className="print-invoice-wrapper">
          <Invoice data={printData} />
        </div>,
        document.body
      )}
    </div>
  );
}
