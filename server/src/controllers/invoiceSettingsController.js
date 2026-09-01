import * as settingsService from "../services/invoiceSettings.js";

export const getSettings = async (req, res, next) => {
  try {
    const settings = await settingsService.getSettings(req.user.id);
    res.json(settings);
  } catch (error) {
    next(error);
  }
};

export const updateSettings = async (req, res, next) => {
  try {
    const settings = await settingsService.updateSettings(req.user.id, req.body);
    res.json(settings);
  } catch (error) {
    next(error);
  }
};
