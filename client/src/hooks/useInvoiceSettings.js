import { useState, useCallback, useEffect, useRef } from "react";
import { invoiceSettingsApi, apiRequest } from "../services/api/index";

const STORAGE_KEY = "invoice_settings";

const defaultSettings = {
  /** Company name — shown as the main header at the top of the invoice */
  companyName: "شرکت تجارتی محسن رسولی",
  /** Company subtitle — shown under the company name */
  companySubtitle: "وارد کننده انواع مواد خام شوید",
  /** Dynamic list of label/value pairs shown in the invoice header below the company name */
  headerEntries: [
    { label: "", value: "۰۷۶۲۵۷۹۶۲" },
    { label: "", value: "۰۷۹۴۸۷۱۳۳۸" },
    { label: "", value: "۰۷۸۶۸۰۶۸۳۶" },
    { label: "", value: "۰۷۰۴۸۶۷۲۵۶" },
  ],
  /** Company address printed in the footer */
  address: "هرات، جاده بهزاد، مارکیت فلان، طبقه دوم",
  /** Note number displayed in the footer */
  noteNumber: "",
  /** Optional company logo (base64 data URL) */
  logo: "",
  /** Logo placement: "top" (above title), "center" (between title & entries), "bottom" (below entries) */
  logoPosition: "top",
  /** Logo horizontal alignment: "center", "left", "right" */
  logoAlign: "center",
  headerColor: "#cddfb8",
  backgroundColor: "#ffffff",
  textColor: "#1f2937",
  /** Prefix prepended to auto-generated invoice numbers (e.g. "INV-") */
  factorPrefix: "",
  /** Next invoice number to use (auto-incremented after each invoice) */
  factorCounter: 1,
  /** Pre-defined list of goods/products for invoice item suggestions */
  goodsList: [],
  /** Prefix prepended to auto-generated receipt numbers (e.g. "RCP-") */
  receiptPrefix: "",
  /** Next receipt number to use (auto-incremented after each receipt) */
  receiptCounter: 1,
};

/**
 * Migrate settings from older formats to the current structure.
 */
function migrateOldSettings(parsed) {
  if (parsed.headerEntries) {
    const entries = parsed.headerEntries;
    const first = entries[0];
    if (first && !first.label?.trim() && !parsed.companyName) {
      const unlabeled = entries.filter((e) => !e.label?.trim());
      const labeled = entries.filter((e) => e.label?.trim());
      return {
        ...parsed,
        companyName: unlabeled[0]?.value || defaultSettings.companyName,
        companySubtitle: unlabeled[1]?.value || "",
        headerEntries: labeled,
      };
    }
    return parsed;
  }

  const entries = [];
  let companyName = parsed.company || "";
  let companySubtitle = parsed.companySubtitle || "";

  if (parsed.phonesLeft) {
    entries.push({ label: "تلفن", value: parsed.phonesLeft[0] || "" });
    entries.push({ label: "تلفن", value: parsed.phonesLeft[1] || "" });
  }
  if (parsed.phonesRight) {
    entries.push({ label: "تلفن", value: parsed.phonesRight[0] || "" });
    entries.push({ label: "تلفن", value: parsed.phonesRight[1] || "" });
  }
  if (parsed.address) {
    entries.push({ label: "آدرس", value: parsed.address });
  }

  return {
    ...parsed,
    companyName: companyName || defaultSettings.companyName,
    companySubtitle: companySubtitle || defaultSettings.companySubtitle,
    headerEntries: entries.length > 0 ? entries : [...defaultSettings.headerEntries],
  };
}

function loadLocalSettings() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      const migrated = migrateOldSettings(parsed);
      return { ...defaultSettings, ...migrated };
    }
  } catch (err) {
    console.warn("Failed to load invoice settings from localStorage:", err);
  }
  return { ...defaultSettings };
}

function saveLocalSettings(settings) {
  try {
    // Don't persist the logo (too large for localStorage in some cases)
    const { logo, ...rest } = settings;
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...rest, logo }));
  } catch (err) {
    console.warn("Failed to save invoice settings to localStorage:", err);
  }
}

export default function useInvoiceSettings() {
  const [settings, setSettings] = useState(loadLocalSettings);
  const loadedRef = useRef(false);

  // On mount, fetch settings from the DB and merge with local state
  useEffect(() => {
    if (loadedRef.current) return;
    loadedRef.current = true;

    (async () => {
      const result = await apiRequest(() => invoiceSettingsApi.get());
      if (result.success && result.data) {
        const dbSettings = { ...defaultSettings, ...result.data };
        setSettings(dbSettings);
        saveLocalSettings(dbSettings);
      }
    })();
  }, []);

  const updateSettings = useCallback((newSettings) => {
    setSettings((prev) => {
      const merged = { ...prev, ...newSettings };
      saveLocalSettings(merged);
      // Persist to DB in the background (fire-and-forget)
      apiRequest(() => invoiceSettingsApi.update(merged)).catch(() => {});
      return merged;
    });
  }, []);

  const resetSettings = useCallback(() => {
    const defaults = { ...defaultSettings };
    saveLocalSettings(defaults);
    setSettings(defaults);
    apiRequest(() => invoiceSettingsApi.update(defaults)).catch(() => {});
  }, []);

  return { settings, updateSettings, resetSettings };
}
