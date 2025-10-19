# 🕯️ Candle Management System - Frontend Applications

A comprehensive frontend solution for candle inventory management, featuring both web and mobile applications with shared API services.

## 🎯 Project Overview

This monorepo contains:
- **Web Application**: React responsive web application
- **Mobile Application**: React Native cross-platform mobile app
- **Shared Services**: Centralized API services and configuration

## 🏗️ Project Structure

```
Repsentationlayer-Candle-System/
├── mobile-app/             # React Native Mobile Application
│   ├── app/               # Expo Router Pages
│   ├── components/        # Reusable Components
│   ├── context/           # State Management
│   ├── hooks/             # Custom Hooks
│   ├── services/          # API Services
│   └── assets/            # Static Assets
├── web-app/               # React Web Application
│   ├── src/
│   │   ├── components/    # Reusable Components
│   │   ├── pages/        # Page Components
│   │   ├── context/      # State Management
│   │   └── services/     # API Services
│   └── public/           # Static Files
├── services/              # Shared API Services
│   ├── config.js         # Centralized Configuration
│   ├── *.Api.js          # API Service Files
│   └── validation.js     # Input Validation
└── package.json          # Monorepo Configuration
```

## 🚀 Quick Start

### Prerequisites
- Node.js 16 or higher
- Yarn 1.22 or higher
- Expo CLI (for mobile development)

### Installation

1. **Clone and setup the monorepo:**
```bash
git clone <your-repo-url>
cd Repsentationlayer-Candle-System
yarn install
```

2. **Start development servers:**

**Web App (React):**
```bash
yarn run web
```

**Mobile App (React Native):**
```bash
yarn run mobile
```

**Both apps simultaneously:**
```bash
yarn run both
```

## 📱 Mobile App (React Native)

### Technology Stack
- **Framework**: React Native with Expo
- **Navigation**: Expo Router
- **State Management**: React Context API
- **UI Components**: Custom components with Lucide icons

### Features
- Product catalog with search and filtering
- Shopping cart with real-time updates
- User authentication and registration
- Order management and tracking
- Admin dashboard for store management
- Offline support with local data persistence

### Development
```bash
cd mobile-app
yarn start         # Start Expo development server
yarn run dev       # Start with telemetry disabled
yarn run build:web # Build for web platform
```

## 🌐 Web App (React)

### Technology Stack
- **Framework**: React with Create React App
- **Routing**: React Router DOM
- **State Management**: React Context API
- **UI Components**: Custom CSS with Lucide icons

### Features
- Responsive design for all screen sizes
- Product catalog with advanced search
- Shopping cart with quantity management
- User authentication and profile management
- Order processing and tracking
- Admin dashboard with user management

### Development
```bash
cd web-app
yarn start         # Start development server
yarn run build     # Build for production
```

## 🔧 Shared Services

### API Configuration
- **Centralized Config**: Single `config.js` for all API endpoints
- **Service Layer**: Modular API service files
- **Error Handling**: Comprehensive error management
- **Authentication**: JWT token management

### Available Services
- **Authentication**: Login, register, password reset
- **Products**: CRUD operations for candle products
- **Orders**: Order creation and management
- **Users**: User and admin management
- **Delivery**: Delivery tracking and management

## 🎓 Academic References

This project implements modern frontend development practices:
- **React Documentation**: Official React and React Native guides
- **Expo Documentation**: Expo SDK and development tools
- **Clean Code Principles**: Robert C. Martin's software engineering principles
- **Component Architecture**: Reusable and maintainable component design

## 📚 Documentation

- [Backend Documentation](../ADP3_Capstone_CandleSystem/README.md) - Spring Boot backend
- [Project Structure](../ADP3_Capstone_CandleSystem/PROJECT_STRUCTURE.md) - Complete project organization
- [References](../ADP3_Capstone_CandleSystem/REFERENCES.md) - Academic and technical references
