import mongoose from "mongoose";

const headerEntrySchema = new mongoose.Schema(
  {
    label: { type: String, default: "" },
    value: { type: String, default: "" },
  },
  { _id: false },
);

const invoiceSettingsSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    companyName: { type: String, default: "" },
    companySubtitle: { type: String, default: "" },
    headerEntries: { type: [headerEntrySchema], default: [] },
    address: { type: String, default: "" },
    noteNumber: { type: String, default: "" },
    logo: { type: String, default: "" },
    logoPosition: { type: String, default: "top" },
    logoAlign: { type: String, default: "center" },
    headerColor: { type: String, default: "#cddfb8" },
    backgroundColor: { type: String, default: "#ffffff" },
    textColor: { type: String, default: "#1f2937" },
    factorPrefix: { type: String, default: "" },
    factorCounter: { type: Number, default: 1 },
    receiptPrefix: { type: String, default: "" },
    receiptCounter: { type: Number, default: 1 },
    goodsList: { type: [String], default: [] },
  },
  { timestamps: true },
);

export default mongoose.model("InvoiceSettings", invoiceSettingsSchema);
