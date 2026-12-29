<div align="center">

# 🖩 Scientific Desktop Calculator

**A dark-themed, multi-mode Scientific Calculator, Programmer Calculator, Date Calculator, and 13-category Universal Unit Converter — built as an installable Progressive Web App (PWA) for web, laptop, and desktop.**

[![React](https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![PWA](https://img.shields.io/badge/PWA-Installable-0078D7?style=for-the-badge&logo=pwa&logoColor=white)](https://web.dev/explore/progressive-web-apps)

[Features](#-features) • [Install as Desktop App](#-install-as-a-standalone-desktop-app) • [Getting Started](#-getting-started) • [Deploy to Vercel](#-deploy-to-vercel) • [Project Structure](#-project-structure)

</div>

---

## ✨ Features

### 🧮 Four Calculator Modes
- **Standard**: Everyday arithmetic (`+`, `-`, `×`, `÷`), percentage (`%`), reciprocal (`¹/x`), square (`x²`), square root (`²√x`), sign toggle (`+/-`), `CE`, `C`, backspace (`⌫`), and full keyboard support (`0–9`, `+`, `-`, `*`, `/`, `Enter`, `Backspace`, `Escape`, `%`).
- **Scientific**: Degree-based trigonometry (`sin`, `cos`, `tan`, `asin`, `acos`, `atan`), logarithms (`log`, `ln`), powers and exponentials (`x^y`, `10^x`, `exp`, `x²`), square root (`√x`), factorial (`n!`), modulo (`mod`), absolute value (`|x|`), and constants (`π`, `e`).
- **Programmer**: Simultaneous live readouts for **HEX**, **DEC**, **OCT**, and **BIN**; click any base row to switch the active input base with automatic base-aware digit validation (`A–F`, `0–9`, `0–7`, `0–1`) and bitwise operations (`LSH`, `RSH`, `OR`, `XOR`, `NOT`, `AND`).
- **Date Calculation**: Computes the exact difference between any two dates (`1900–2099`) with strict calendar validation, returning total days and a years/months/days breakdown.

### 🔄 Universal Unit Converter (13 Categories)
Convert values in real time with an integrated numeric keypad across **13 unit categories**:
- **Currency**: USD, EUR, GBP, INR, JPY *(static reference rates)*
- **Volume**: Liters, Milliliters, Gallons (US), Cups, Cubic Meters
- **Length**: Meters, Kilometers, Centimeters, Millimeters, Miles, Feet, Inches
- **Weight and mass**: Kilograms, Grams, Pounds, Ounces
- **Temperature**: Celsius, Fahrenheit, Kelvin
- **Energy**: Joules, Kilojoules, Calories, Kilocalories
- **Area**: Square Meters, Hectares, Acres, Square Feet
- **Speed**: Meters/Sec, Km/h, Mph, Knots
- **Time**: Seconds, Minutes, Hours, Days
- **Power**: Watts, Kilowatts, Horsepower
- **Data**: Bytes, Kilobytes, Megabytes, Gigabytes
- **Pressure**: Pascals, Bar, PSI, Atmospheres
- **Angle**: Degrees, Radians, Gradians

### 💻 Installable PWA & Offline Support
- **One-Click Desktop & Mobile Install**: Built-in **Install App** button in the header captures Chrome/Edge's native `beforeinstallprompt` event and hides itself automatically when running in standalone app mode.
- **Cross-Platform Guidance**: Includes dedicated installation instructions for macOS Safari (`File → Add to Dock`), iOS Safari (`Share → Add to Home Screen`), and embedded browser previews.
- **Offline-Ready**: Powered by `vite-plugin-pwa` and Workbox, precaching app assets for offline use with a live **Offline Mode** status indicator when disconnected.

### 🎨 Responsive Desktop-Inspired UI
- **Dark Theme Palette**: Built on `#1E1E1E`, `#252526`, `#0078D7`, and `#4CC2FF` accents for high contrast and zero eye strain.
- **Adaptive History Panel**: Automatically docks side-by-side on viewports wider than `700px` and collapses into an overlay drawer on narrower screens, with one-click **Clear** history.
- **Collapsible Navigation Sidebar**: Quick switching across all 4 calculator modes and 13 converter categories.

---

## 📲 Install as a Standalone Desktop App

Once opened in its own browser tab (for example, on your live Vercel HTTPS URL):

- **Windows / macOS / Linux (Chrome or Edge):** Click **Install App** in the top-right header (or click the **Install** icon in the browser address bar) to open and pin the calculator as a standalone desktop window.
- **macOS (Safari):** Open **File → Add to Dock** from the menu bar.
- **iPhone / iPad (Safari):** Tap **Share → Add to Home Screen**.

---

## 🚀 Getting Started

### Prerequisites
- **Node.js 20+** and **npm**

### Local Development

```bash
# 1. Install dependencies
npm install

# 2. Start the development server (http://localhost:3000)
npm run dev
```

### Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts Vite dev server on `0.0.0.0:3000` with PWA dev service worker enabled |
| `npm run build` | Builds production bundle and Workbox service worker into `dist/` |
| `npm run lint` | Runs TypeScript type-checking (`tsc --noEmit`) |
| `npm run preview` | Serves the production `dist/` build locally on port `3000` |

---

## ☁️ Deploy to Vercel

This repository includes a pre-configured `vercel.json` with Vite settings and non-stale cache headers for `/sw.js` and `/manifest.webmanifest`.

1. Push the repository to **GitHub**.
2. Go to [vercel.com](https://vercel.com) → **Add New… → Project** and import your repository.
3. Verify the project settings:

| Setting | Value |
| :--- | :--- |
| **Framework Preset** | `Vite` |
| **Root Directory** | `./` |
| **Build Command** | `npm run build` |
| **Output Directory** | `dist` |
| **Install Command** | `npm install` |
| **Environment Variables** | *None required* |

4. Click **Deploy**.

---

## 📁 Project Structure

```text
├── public/
│   ├── apple-touch-icon.png      # 180x180 iOS Safari touch icon
│   ├── icon.svg                  # Vector app icon
│   ├── pwa-192x192.png           # Standard PWA icon (192x192)
│   ├── pwa-512x512.png           # Standard PWA icon (512x512)
│   └── pwa-maskable-512x512.png  # Adaptive maskable icon with safe-zone padding
├── src/
│   ├── components/
│   │   ├── DateCalculator.tsx        # Date difference mode (1900–2099)
│   │   ├── GenericConverter.tsx      # 13-category unit converter & keypad
│   │   ├── MainCalculator.tsx        # Standard & Scientific modes + keyboard input
│   │   ├── OfflineIndicator.tsx      # Offline status badge
│   │   ├── ProgrammerCalculator.tsx  # HEX/DEC/OCT/BIN & bitwise operations
│   │   └── PWAInstallButton.tsx      # Header install CTA + platform install modal
│   ├── constants/
│   │   └── calculatorData.ts     # Conversion rates, icons, and navigation config
│   ├── hooks/
│   │   └── usePWAInstall.ts      # beforeinstallprompt & standalone detection hook
│   ├── App.tsx                   # App shell, sidebar navigation, responsive history
│   ├── index.css                 # Tailwind CSS entry & base dark theme styles
│   └── main.tsx                  # React root + service worker registration
├── index.html                    # HTML entry with PWA & Apple meta tags
├── package.json                  # Dependencies and npm scripts
├── tsconfig.json                 # TypeScript configuration + PWA client types
├── vercel.json                   # Vercel Vite config & SW/manifest cache headers
└── vite.config.ts                # Vite + Tailwind + VitePWA configuration
```
