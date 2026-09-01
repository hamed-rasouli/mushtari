import InvoiceSettings from "../models/invoiceSettings.js";

export const getSettings = async (userId) => {
  let settings = await InvoiceSettings.findOne({ user: userId });
  if (!settings) {
    settings = await InvoiceSettings.create({ user: userId });
  }
  return settings;
};

export const updateSettings = async (userId, data) => {
  const settings = await InvoiceSettings.findOneAndUpdate(
    { user: userId },
    { $set: data },
    { new: true, runValidators: true, upsert: true },
  );
  return settings;
};
