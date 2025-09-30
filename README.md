# Ezelina Candle System - Monorepo

A complete candle e-commerce system with mobile app, web app, and shared services.

## 🏗️ Project Structure

```
candle-system-monorepo/
├── mobile-app/          # React Native mobile application
├── web-app/            # React web application  
├── services/           # Shared API services
└── package.json        # Root package.json for monorepo management
```

## 🚀 Quick Start

### Prerequisites
- Node.js >= 16.0.0
- npm >= 8.0.0
- For mobile development: Expo CLI

### Installation

1. **Clone and setup the monorepo:**
```bash
git clone <your-repo-url>
cd candle-system-monorepo
npm run setup
```

2. **Start development servers:**

**Mobile App (React Native):**
```bash
npm run mobile
# or
npm run dev:mobile
```

**Web App (React):**
```bash
npm run web
# or
npm run dev:web
```

**Both apps simultaneously:**
```bash
npm run both
# or
npm run dev:both
```

## 📱 Mobile App (React Native)

- **Framework:** React Native with Expo
- **Navigation:** Expo Router
- **State Management:** React Context
- **UI Components:** Custom components with Lucide icons

### Features:
- Product catalog with search
- Shopping cart functionality
- User authentication
- Order management
- Admin dashboard

### Development:
```bash
cd mobile-app
npm start          # Start Expo development server
npm run dev        # Start with telemetry disabled
npm run build:web   # Build for web
```

## 🌐 Web App (React)

- **Framework:** React with Create React App
- **Routing:** React Router DOM
- **State Management:** React Context
- **UI Components:** Custom CSS with Lucide icons

### Features:
- Responsive design
- Product catalog with search
- Shopping cart functionality
- User authentication
- Order management
- Admin dashboard

### Development:
```bash
cd web-app
npm start          # Start development server
npm run build      # Build for production
```

## 🔧 Services (Shared API Layer)

- **HTTP Client:** Axios
- **Configuration:** Centralized API config
- **Endpoints:** All backend API integrations

### Available Services:
- `ProductApi` - Product management
- `OrderApi` - Order management
- `RetailStoreApi` - User/Store management
- `AdminApi` - Admin operations
- `DriverApi` - Driver management
- `InvoiceApi` - Invoice operations
- `DeliveryApi` - Delivery management
- `ManufactureApi` - Manufacturer management

### Usage in Apps:
```javascript
import { ProductApi, OrderApi } from '../services';

// Get all products
const products = await ProductApi.getAll();

// Create an order
const order = await OrderApi.create(orderData);
```

## 🛠️ Available Scripts

### Root Level Commands:
```bash
npm run setup          # Install all dependencies
npm run mobile         # Start mobile app
npm run web           # Start web app
npm run both          # Start both apps
npm run build:all     # Build both apps
npm run clean         # Clean node_modules
npm run clean:all     # Clean everything including build files
```

### Individual App Commands:
```bash
# Mobile App
npm run dev:mobile    # Start mobile development
npm run build:mobile  # Build mobile app

# Web App  
npm run dev:web       # Start web development
npm run build:web    # Build web app
```

## 🔧 Configuration

### API Configuration
Update the API base URL in `services/config.js`:
```javascript
const API_CONFIG = {
  BASE_URL: 'http://your-backend-url:port/CandleSystem',
  // ... other config
};
```

### Mobile App Configuration
- Update `mobile-app/app.json` for app metadata
- Configure Expo settings in `mobile-app/package.json`

### Web App Configuration
- Update `web-app/public/manifest.json` for PWA settings
- Configure build settings in `web-app/package.json`

## 📦 Dependencies

### Shared Dependencies:
- `axios` - HTTP client for API calls
- `lucide-react` / `lucide-react-native` - Icon library

### Mobile App Dependencies:
- `expo` - React Native framework
- `expo-router` - File-based routing
- `react-native` - Mobile framework

### Web App Dependencies:
- `react` - Web framework
- `react-dom` - DOM rendering
- `react-router-dom` - Web routing
- `react-scripts` - Build tools

## 🚀 Deployment

### Mobile App:
```bash
cd mobile-app
npm run build:web    # Build for web deployment
```

### Web App:
```bash
cd web-app
npm run build        # Build for production
# Deploy the 'build' folder to your hosting service
```

## 🤝 Development Workflow

1. **Make changes to shared services** - Update API calls, add new endpoints
2. **Test in both apps** - Ensure changes work in mobile and web
3. **Update documentation** - Keep README and code comments updated
4. **Build and test** - Run build commands to ensure everything works

## 📝 Notes

- Both apps share the same API services from the `services/` directory
- Mobile app uses React Native components, web app uses HTML/CSS
- State management is handled by React Context in both apps
- API configuration is centralized in `services/config.js`
- Both apps support the same features with platform-appropriate UI

## 🐛 Troubleshooting

### Common Issues:

1. **Port conflicts:** Make sure ports 3000 (web) and 8081 (mobile) are available
2. **API connection:** Verify the backend URL in `services/config.js`
3. **Dependencies:** Run `npm run clean && npm run setup` to reinstall everything
4. **Mobile issues:** Clear Expo cache with `expo start -c`

### Getting Help:
- Check the individual app README files
- Review the services documentation
- Check console logs for API errors
- Verify network connectivity to backend
