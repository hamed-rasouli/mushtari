import apiClient from "./apiClient";

export const invoiceSettingsApi = {
  get() {
    return apiClient.get("/invoice-settings");
  },

  update(data) {
    return apiClient.put("/invoice-settings", data);
  },
};
