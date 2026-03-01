# PocketPlan Bank

A complete fintech mobile app prototype built with Expo React Native. Simulates a UPI-based digital banking experience with analytics, investments, and goal planning.

## Architecture

**Stack:**
- Expo SDK 54 / React Native
- Expo Router (file-based routing)
- TypeScript
- AsyncStorage (local persistence)
- react-native-svg (charts)
- expo-linear-gradient, expo-haptics, expo-blur

**Font:** DM Sans (Google Fonts via @expo-google-fonts/dm-sans)

**Colors:** Deep navy (#0A1628) primary, teal/mint (#00D4AA) accent

## App Structure

```
app/
  _layout.tsx          # Root layout (fonts, providers)
  index.tsx            # Entry redirect (onboarding → auth → tabs)
  onboarding.tsx       # 3-slide animated onboarding
  auth.tsx             # Phone + OTP + 4-digit UPI PIN
  scan.tsx             # Scan & Pay (camera mock + payment flow)
  receive.tsx          # Receive money (QR code + UPI ID)
  settings.tsx         # Settings (PIN, theme, privacy, reset)
  (tabs)/
    _layout.tsx        # Tab bar (NativeTabs + ClassicTabs fallback)
    index.tsx          # Dashboard (balance, quick actions, charts)
    transactions.tsx   # Transaction feed (filter, detail modal)
    analytics.tsx      # Analytics (donut chart, bar graph, breakdown)
    invest.tsx         # Investment plans (Conservative/Balanced/Aggressive)
    goals.tsx          # Goal planner (create, track, fund goals)

contexts/
  AppContext.tsx        # Central state (user, balance, transactions, goals)

components/
  DonutChart.tsx        # SVG donut chart
  TransactionItem.tsx   # Transaction list item
  ErrorBoundary.tsx     # Error boundary wrapper
```

## Key Features

1. **Onboarding** - 3 animated slides with scroll-linked animations
2. **Auth** - Phone + fake OTP (123456) + 4-digit PIN numpad
3. **Dashboard** - Balance card, quick actions, spending donut, recent transactions
4. **Scan & Pay** - Animated QR scanner, amount entry, payment confirmation, UTR number
5. **Receive Money** - Static QR code rendering + UPI ID sharing
6. **Transactions** - Category filtering, date grouping, detail modal with full info
7. **Analytics** - Donut chart, 6-month bar chart, category breakdown, recurring detection
8. **Invest** - Risk profile selector with allocation breakdowns and projections
9. **Goals** - Goal creation with type selection, progress tracking, monthly contributions
10. **Settings** - PIN change numpad, theme selection, data reset, logout

## Design System

- **Primary:** #0A1628 (deep navy)
- **Accent:** #00D4AA (teal/mint)  
- **Background:** #F0F4F8
- **Cards:** Dark: #111E33, Light: #FFFFFF
- **Typography:** DM Sans (400, 500, 600, 700)

## Demo Data

- Starting balance: ₹87,350
- 12 pre-loaded transactions across all categories
- 2 pre-loaded goals (Emergency Fund, Goa Trip)
- Fake OTP: 123456
