// Adapter config file for mobile app services
// Re-export the monorepo shared config so imports like './config' work inside mobile-app/services
import API_CONFIG from '../../services/config';

export default API_CONFIG;
export const API_BASE_URL = API_CONFIG.BASE_URL;
