/**
 * Validation Utilities for Candle System
 * 
 * This service provides comprehensive validation functions
 * that match the backend Helper class validation patterns.
 */

// Validation functions matching backend Helper class
export const ValidationHelper = {
  isNullOrEmpty: (str) => {
    return str == null || str === undefined || str === '';
  },

  isValidEmail: (email) => {
    if (ValidationHelper.isNullOrEmpty(email)) {
      return false;
    }
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return emailRegex.test(email);
  },

  isValidPhoneNumber: (phoneNumber) => {
    if (ValidationHelper.isNullOrEmpty(phoneNumber)) {
      return false;
    }
    // Remove all non-digit characters for validation
    const cleanPhone = phoneNumber.replace(/\D/g, '');
    // Check if it's 10-15 digits
    return cleanPhone.length >= 10 && cleanPhone.length <= 15;
  },

  isValidPassword: (password) => {
    if (ValidationHelper.isNullOrEmpty(password)) {
      return false;
    }
    // At least 8 characters, uppercase, lowercase, number, and special character
    const minLength = password.length >= 8;
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumbers = /\d/.test(password);
    const hasSpecialChar = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~`]/.test(password);
    
    return minLength && hasUpperCase && hasLowerCase && hasNumbers && hasSpecialChar;
  },

  isValidStoreName: (storeName) => {
    if (ValidationHelper.isNullOrEmpty(storeName)) {
      return false;
    }
    // Store name should be at least 2 characters and contain only letters, spaces, and basic punctuation
    return storeName.length >= 2 && /^[a-zA-Z0-9\s\-&.,'()]+$/.test(storeName);
  },

  isValidName: (name) => {
    if (ValidationHelper.isNullOrEmpty(name)) {
      return false;
    }
    // Name should be at least 2 characters and contain only letters and spaces
    return name.length >= 2 && /^[a-zA-Z\s]+$/.test(name);
  },

  isValidAddress: (address) => {
    if (ValidationHelper.isNullOrEmpty(address)) {
      return false;
    }
    // Address should be at least 3 characters
    return address.length >= 3;
  },

  isValidPostalCode: (postalCode) => {
    if (ValidationHelper.isNullOrEmpty(postalCode)) {
      return false;
    }
    // South African postal codes are 4 digits
    return /^\d{4}$/.test(postalCode);
  },

  isValidCountry: (country) => {
    if (ValidationHelper.isNullOrEmpty(country)) {
      return false;
    }
    // Country should be at least 2 characters
    return country.length >= 2;
  },

  isValidProvince: (province) => {
    if (ValidationHelper.isNullOrEmpty(province)) {
      return false;
    }
    // Province should not be empty
    return province.length > 0;
  },

  isValidUsername: (username) => {
    if (ValidationHelper.isNullOrEmpty(username)) {
      return false;
    }
    // Username should be 3-20 characters, alphanumeric and underscores only
    return username.length >= 3 && username.length <= 20 && /^[a-zA-Z0-9_]+$/.test(username);
  },

  passwordsMatch: (password, confirmPassword) => {
    return password === confirmPassword;
  },

  // Payment validation methods
  isValidCardNumber: (cardNumber) => {
    if (ValidationHelper.isNullOrEmpty(cardNumber)) {
      return false;
    }
    // Remove spaces and check if it's 16 digits
    const cleanCardNumber = cardNumber.replace(/\s/g, '');
    return /^\d{16}$/.test(cleanCardNumber);
  },

  isValidExpiryDate: (expiryDate) => {
    if (ValidationHelper.isNullOrEmpty(expiryDate)) {
      return false;
    }
    // Format: MM/YY
    return /^(0[1-9]|1[0-2])\/([0-9]{2})$/.test(expiryDate);
  },

  isValidCvv: (cvv) => {
    if (ValidationHelper.isNullOrEmpty(cvv)) {
      return false;
    }
    // CVV should be 3 digits
    return /^\d{3}$/.test(cvv);
  },

  isValidNameOnCard: (nameOnCard) => {
    if (ValidationHelper.isNullOrEmpty(nameOnCard)) {
      return false;
    }
    // Name should be at least 2 characters and contain only letters and spaces
    return nameOnCard.length >= 2 && /^[a-zA-Z\s]+$/.test(nameOnCard);
  },

  isValidAmount: (amount) => {
    if (ValidationHelper.isNullOrEmpty(amount)) {
      return false;
    }
    const numAmount = parseFloat(amount);
    return !isNaN(numAmount) && numAmount > 0;
  }
};

// Form validation functions
export const FormValidation = {
  validateStoreRegistration: (formData) => {
    const errors = {};

    // Store name validation
    if (!ValidationHelper.isValidStoreName(formData.storeName)) {
      errors.storeName = 'Store name must be at least 2 characters and contain only letters, numbers, spaces, and basic punctuation';
    }

    // Store email validation
    if (!ValidationHelper.isValidEmail(formData.storeEmail)) {
      errors.storeEmail = 'Please enter a valid email address';
    }

    // Password validation
    if (!ValidationHelper.isValidPassword(formData.password)) {
      errors.password = 'Password must be at least 8 characters with at least one letter and one number';
    }

    // Confirm password validation
    if (!ValidationHelper.passwordsMatch(formData.password, formData.confirmPassword)) {
      errors.confirmPassword = 'Passwords do not match';
    }

    // Address validation
    if (!ValidationHelper.isValidAddress(formData.streetNumber)) {
      errors.streetNumber = 'Street number is required';
    }

    if (!ValidationHelper.isValidAddress(formData.streetName)) {
      errors.streetName = 'Street name is required';
    }

    if (!ValidationHelper.isValidAddress(formData.suburb)) {
      errors.suburb = 'Suburb is required';
    }

    if (!ValidationHelper.isValidAddress(formData.city)) {
      errors.city = 'City is required';
    }

    if (!ValidationHelper.isValidPostalCode(formData.postalCode)) {
      errors.postalCode = 'Postal code must be 4 digits';
    }

    if (!ValidationHelper.isValidCountry(formData.country)) {
      errors.country = 'Country is required';
    }

    if (!ValidationHelper.isValidProvince(formData.province)) {
      errors.province = 'Province is required';
    }

    // Contact person validation
    if (!ValidationHelper.isValidName(formData.contactFirstName)) {
      errors.contactFirstName = 'First name must be at least 2 characters and contain only letters';
    }

    if (!ValidationHelper.isValidName(formData.contactLastName)) {
      errors.contactLastName = 'Last name must be at least 2 characters and contain only letters';
    }

    if (!ValidationHelper.isValidEmail(formData.contactEmail)) {
      errors.contactEmail = 'Please enter a valid email address';
    }

    if (!ValidationHelper.isValidPhoneNumber(formData.contactPhone)) {
      errors.contactPhone = 'Please enter a valid phone number (10-15 digits)';
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  },

  validateAdminRegistration: (formData) => {
    const errors = {};

    if (!ValidationHelper.isValidUsername(formData.username)) {
      errors.username = 'Username must be 3-20 characters and contain only letters, numbers, and underscores';
    }

    if (!ValidationHelper.isValidEmail(formData.adminEmail)) {
      errors.adminEmail = 'Please enter a valid email address';
    }

    if (!ValidationHelper.isValidPhoneNumber(formData.adminPhoneNumber)) {
      errors.adminPhoneNumber = 'Please enter a valid phone number (10-15 digits)';
    }

    if (!ValidationHelper.isValidPassword(formData.password)) {
      errors.password = 'Password must be at least 8 characters with at least one letter and one number';
    }

    if (!ValidationHelper.passwordsMatch(formData.password, formData.confirmPassword)) {
      errors.confirmPassword = 'Passwords do not match';
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  },

  validateDriverRegistration: (formData) => {
    const errors = {};

    if (!ValidationHelper.isValidUsername(formData.username)) {
      errors.username = 'Username must be 3-20 characters and contain only letters, numbers, and underscores';
    }

    if (!ValidationHelper.isValidEmail(formData.driverEmail)) {
      errors.driverEmail = 'Please enter a valid email address';
    }

    if (!ValidationHelper.isValidPhoneNumber(formData.driverPhoneNumber)) {
      errors.driverPhoneNumber = 'Please enter a valid phone number (10-15 digits)';
    }

    if (!ValidationHelper.isValidPassword(formData.password)) {
      errors.password = 'Password must be at least 8 characters with at least one letter and one number';
    }

    if (!ValidationHelper.passwordsMatch(formData.password, formData.confirmPassword)) {
      errors.confirmPassword = 'Passwords do not match';
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  },

  validatePayment: (formData) => {
    const errors = {};

    // Amount validation
    if (!ValidationHelper.isValidAmount(formData.totalAmount)) {
      errors.totalAmount = 'Please enter a valid amount greater than 0';
    }

    // Card number validation
    if (!ValidationHelper.isValidCardNumber(formData.cardNumber)) {
      errors.cardNumber = 'Please enter a valid 16-digit card number';
    }

    // Name on card validation
    if (!ValidationHelper.isValidNameOnCard(formData.nameOnCard)) {
      errors.nameOnCard = 'Name on card must be at least 2 characters and contain only letters';
    }

    // Expiry date validation
    if (!ValidationHelper.isValidExpiryDate(formData.expiryDate)) {
      errors.expiryDate = 'Please enter expiry date in MM/YY format';
    }

    // CVV validation
    if (!ValidationHelper.isValidCvv(formData.cvv)) {
      errors.cvv = 'CVV must be 3 digits';
    }

    // Bank validation
    if (!formData.bank || formData.bank === '') {
      errors.bank = 'Please select a bank';
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  }
};

// Input formatting utilities
export const InputFormatter = {
  formatPhoneNumber: (text) => {
    // Remove all non-digit characters
    const cleaned = text.replace(/\D/g, '');
    
    // Format as XXX XXX XXXX for South African numbers
    if (cleaned.length <= 3) {
      return cleaned;
    } else if (cleaned.length <= 6) {
      return `${cleaned.slice(0, 3)} ${cleaned.slice(3)}`;
    } else if (cleaned.length <= 10) {
      return `${cleaned.slice(0, 3)} ${cleaned.slice(3, 6)} ${cleaned.slice(6)}`;
    } else {
      return `${cleaned.slice(0, 3)} ${cleaned.slice(3, 6)} ${cleaned.slice(6, 10)}`;
    }
  },

  formatPostalCode: (text) => {
    // Remove all non-digit characters and limit to 4 digits
    return text.replace(/\D/g, '').slice(0, 4);
  },

  cleanPhoneNumber: (phoneNumber) => {
    // Remove all formatting and return just digits
    return phoneNumber.replace(/\D/g, '');
  },

  formatCardNumber: (text) => {
    // Remove all non-digit characters
    const cleaned = text.replace(/\D/g, '');
    
    // Format as XXXX XXXX XXXX XXXX
    if (cleaned.length <= 4) {
      return cleaned;
    } else if (cleaned.length <= 8) {
      return cleaned.substring(0, 4) + ' ' + cleaned.substring(4);
    } else if (cleaned.length <= 12) {
      return cleaned.substring(0, 4) + ' ' + cleaned.substring(4, 8) + ' ' + cleaned.substring(8);
    } else {
      return cleaned.substring(0, 4) + ' ' + cleaned.substring(4, 8) + ' ' + 
             cleaned.substring(8, 12) + ' ' + cleaned.substring(12, 16);
    }
  },

  formatExpiryDate: (text) => {
    // Remove all non-digit characters
    const cleaned = text.replace(/\D/g, '');
    
    if (cleaned.length <= 2) {
      return cleaned;
    } else {
      return cleaned.substring(0, 2) + '/' + cleaned.substring(2, 4);
    }
  },

  formatCvv: (text) => {
    // Remove all non-digit characters and limit to 3 digits
    return text.replace(/\D/g, '').slice(0, 3);
  },

  cleanCardNumber: (cardNumber) => {
    // Remove all formatting and return just digits
    return cardNumber.replace(/\D/g, '');
  }
};
