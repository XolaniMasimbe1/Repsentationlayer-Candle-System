/**
 * Frontend Enum Utilities for Candle System
 * 
 * These enums match the backend domain enums to ensure consistency
 * between frontend and backend data structures.
 */

// PaymentType enum matching backend
export const PaymentType = {
  CASH: 'CASH',
  CREDIT_CARD: 'CREDIT_CARD',
  EFT: 'EFT'
};

// BankName enum matching backend
export const BankName = {
  ABSA: 'ABSA',
  CAPITEC: 'CAPITEC',
  FNB: 'FNB',
  NEDBANK: 'NEDBANK',
  STANDARD_BANK: 'STANDARD_BANK',
  INVESTEC: 'INVESTEC',
  AFRICAN_BANK: 'AFRICAN_BANK',
  BIDVEST_BANK: 'BIDVEST_BANK',
  DISCOVERY_BANK: 'DISCOVERY_BANK',
  GROBANK: 'GROBANK',
  HABIB_OVERSEAS_BANK: 'HABIB_OVERSEAS_BANK',
  IMPERIAL_BANK: 'IMPERIAL_BANK',
  MERCANTILE_BANK: 'MERCANTILE_BANK',
  OLD_MUTUAL_BANK: 'OLD_MUTUAL_BANK',
  POSTBANK: 'POSTBANK',
  SASFIN_BANK: 'SASFIN_BANK',
  TYMEBANK: 'TYMEBANK',
  U_BANK: 'U_BANK',
  VBS_MUTUAL_BANK: 'VBS_MUTUAL_BANK'
};

// Province enum matching backend
export const Province = {
  EASTERN_CAPE: 'EASTERN_CAPE',
  FREE_STATE: 'FREE_STATE',
  GAUTENG: 'GAUTENG',
  KWAZULU_NATAL: 'KWAZULU_NATAL',
  LIMPOPO: 'LIMPOPO',
  MPUMALANGA: 'MPUMALANGA',
  NORTHERN_CAPE: 'NORTHERN_CAPE',
  NORTH_WEST: 'NORTH_WEST',
  WESTERN_CAPE: 'WESTERN_CAPE'
};

// Display names for UI
export const BankDisplayNames = {
  [BankName.ABSA]: 'ABSA Bank',
  [BankName.CAPITEC]: 'Capitec Bank',
  [BankName.FNB]: 'First National Bank (FNB)',
  [BankName.NEDBANK]: 'Nedbank',
  [BankName.STANDARD_BANK]: 'Standard Bank',
  [BankName.INVESTEC]: 'Investec Bank',
  [BankName.AFRICAN_BANK]: 'African Bank',
  [BankName.BIDVEST_BANK]: 'Bidvest Bank',
  [BankName.DISCOVERY_BANK]: 'Discovery Bank',
  [BankName.GROBANK]: 'Grobank',
  [BankName.HABIB_OVERSEAS_BANK]: 'Habib Overseas Bank',
  [BankName.IMPERIAL_BANK]: 'Imperial Bank',
  [BankName.MERCANTILE_BANK]: 'Mercantile Bank',
  [BankName.OLD_MUTUAL_BANK]: 'Old Mutual Bank',
  [BankName.POSTBANK]: 'Postbank',
  [BankName.SASFIN_BANK]: 'Sasfin Bank',
  [BankName.TYMEBANK]: 'TymeBank',
  [BankName.U_BANK]: 'U Bank',
  [BankName.VBS_MUTUAL_BANK]: 'VBS Mutual Bank'
};

export const ProvinceDisplayNames = {
  [Province.EASTERN_CAPE]: 'Eastern Cape',
  [Province.FREE_STATE]: 'Free State',
  [Province.GAUTENG]: 'Gauteng',
  [Province.KWAZULU_NATAL]: 'KwaZulu-Natal',
  [Province.LIMPOPO]: 'Limpopo',
  [Province.MPUMALANGA]: 'Mpumalanga',
  [Province.NORTHERN_CAPE]: 'Northern Cape',
  [Province.NORTH_WEST]: 'North West',
  [Province.WESTERN_CAPE]: 'Western Cape'
};

export const PaymentTypeDisplayNames = {
  [PaymentType.CASH]: 'Cash',
  [PaymentType.CREDIT_CARD]: 'Credit Card',
  [PaymentType.EFT]: 'Electronic Funds Transfer'
};

// Helper functions
export const getBankDisplayName = (bankName) => {
  return BankDisplayNames[bankName] || bankName;
};

export const getProvinceDisplayName = (province) => {
  return ProvinceDisplayNames[province] || province;
};

export const getPaymentTypeDisplayName = (paymentType) => {
  return PaymentTypeDisplayNames[paymentType] || paymentType;
};

// Get all enum values as arrays for dropdowns
export const getAllBanks = () => Object.values(BankName);
export const getAllProvinces = () => Object.values(Province);
export const getAllPaymentTypes = () => Object.values(PaymentType);

// Get enum options for UI components
export const getBankOptions = () => 
  Object.entries(BankDisplayNames).map(([value, label]) => ({ value, label }));

export const getProvinceOptions = () => 
  Object.entries(ProvinceDisplayNames).map(([value, label]) => ({ value, label }));

export const getPaymentTypeOptions = () => 
  Object.entries(PaymentTypeDisplayNames).map(([value, label]) => ({ value, label }));
