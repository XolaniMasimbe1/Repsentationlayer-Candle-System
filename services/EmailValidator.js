/**
 * Email Validation Utility for Candle System
 * 
 * This utility provides comprehensive email validation that supports:
 * - All standard domains: .com, .org, .net, .edu, .gov, .mil, .int
 * - Academic domains: .ac.za, .ac.uk, .edu.au, etc.
 * - International domains: .co.za, .co.uk, .com.au, etc.
 * - Custom domains: @cput, @mycput, @yahoo, @gmail, etc.
 * - Local domains without dots: @cput, @mycput, @yahoo, @gmail
 */

class EmailValidator {
  /**
   * Comprehensive email validation
   * @param {string} email - Email address to validate
   * @returns {Object} Validation result with valid boolean and message
   */
  static validateEmail(email) {
    if (!email || email.trim() === '') {
      return { valid: false, message: 'Please enter your email address' };
    }

    const trimmedEmail = email.trim().toLowerCase();
    
    // Comprehensive email regex that supports all valid email formats
    const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
    
    if (!emailRegex.test(trimmedEmail)) {
      return { valid: false, message: 'Please enter a valid email address' };
    }

    // Check for basic structure
    const parts = trimmedEmail.split('@');
    if (parts.length !== 2) {
      return { valid: false, message: 'Please enter a valid email address' };
    }

    const [localPart, domain] = parts;
    
    // Validate local part (username)
    if (localPart.length === 0 || localPart.length > 64) {
      return { valid: false, message: 'Email username is too long (max 64 characters)' };
    }

    if (localPart.startsWith('.') || localPart.endsWith('.')) {
      return { valid: false, message: 'Email username cannot start or end with a dot' };
    }

    if (localPart.includes('..')) {
      return { valid: false, message: 'Email username cannot contain consecutive dots' };
    }

    // Validate domain
    if (domain.length === 0 || domain.length > 253) {
      return { valid: false, message: 'Email domain is too long (max 253 characters)' };
    }

    if (domain.startsWith('.') || domain.endsWith('.')) {
      return { valid: false, message: 'Email domain cannot start or end with a dot' };
    }

    if (domain.includes('..')) {
      return { valid: false, message: 'Email domain cannot contain consecutive dots' };
    }

    // Check if domain has at least one dot (except for local domains like @cput, @mycput)
    if (!domain.includes('.')) {
      // Allow local domains like @cput, @mycput, @yahoo, @gmail
      if (domain.length < 2 || domain.length > 63) {
        return { valid: false, message: 'Please enter a valid email domain' };
      }
    } else {
      // Validate domain structure for domains with dots
      const domainParts = domain.split('.');
      for (const part of domainParts) {
        if (part.length === 0 || part.length > 63) {
          return { valid: false, message: 'Invalid domain structure' };
        }
        
        // Each domain part should be valid
        if (!part.match(/^[a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?$/)) {
          return { valid: false, message: 'Invalid domain format' };
        }
      }
    }

    return { valid: true, message: 'Valid email address' };
  }

  /**
   * Check if email is from a known domain type
   * @param {string} email - Email address to check
   * @returns {Object} Domain type information
   */
  static getEmailDomainType(email) {
    const validation = this.validateEmail(email);
    if (!validation.valid) {
      return { type: 'invalid', description: 'Invalid email' };
    }

    const domain = email.split('@')[1].toLowerCase();
    
    // Academic domains
    if (domain.includes('.ac.') || domain.includes('.edu') || domain.includes('cput') || domain.includes('university') || domain.includes('college')) {
      return { type: 'academic', description: 'Academic institution' };
    }
    
    // Government domains
    if (domain.endsWith('.gov') || domain.endsWith('.mil') || domain.includes('government')) {
      return { type: 'government', description: 'Government institution' };
    }
    
    // International domains
    if (domain.includes('.co.') || domain.includes('.ac.') || domain.includes('.org.')) {
      return { type: 'international', description: 'International domain' };
    }
    
    // Common domains
    if (domain.includes('gmail') || domain.includes('yahoo') || domain.includes('hotmail') || domain.includes('outlook')) {
      return { type: 'common', description: 'Common email provider' };
    }
    
    // Local domains
    if (!domain.includes('.')) {
      return { type: 'local', description: 'Local domain' };
    }
    
    return { type: 'custom', description: 'Custom domain' };
  }

  /**
   * Sanitize email address for safe processing
   * @param {string} email - Email address to sanitize
   * @returns {string} Sanitized email address
   */
  static sanitizeEmail(email) {
    if (!email) return '';
    return email.trim().toLowerCase();
  }

  /**
   * Get email domain
   * @param {string} email - Email address
   * @returns {string|null} Domain part of email, null if invalid
   */
  static getEmailDomain(email) {
    const validation = this.validateEmail(email);
    if (!validation.valid) {
      return null;
    }
    
    const parts = email.split('@');
    return parts.length === 2 ? parts[1].toLowerCase() : null;
  }

  /**
   * Check if email is from a specific domain
   * @param {string} email - Email address to check
   * @param {string} targetDomain - Domain to check against
   * @returns {boolean} True if email is from target domain
   */
  static isFromDomain(email, targetDomain) {
    const domain = this.getEmailDomain(email);
    if (!domain) return false;
    
    return domain === targetDomain.toLowerCase();
  }

  /**
   * Get list of supported domain examples
   * @returns {Array} Array of example domains
   */
  static getSupportedDomainExamples() {
    return [
      'user@gmail.com',
      'user@yahoo.com',
      'user@hotmail.com',
      'user@outlook.com',
      'user@cput.ac.za',
      'user@mycput.ac.za',
      'user@uct.ac.za',
      'user@wits.ac.za',
      'user@company.com',
      'user@business.org',
      'user@organization.net',
      'user@institution.edu',
      'user@government.gov',
      'user@military.mil',
      'user@international.int',
      'user@cput',
      'user@mycput',
      'user@yahoo',
      'user@gmail'
    ];
  }

}

export default EmailValidator;
