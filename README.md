# e-GRCP Platform

Enterprise Governance, Risk, Compliance & Procurement Platform built with React 19, Vite, Redux Toolkit, Redux Persist, React Router DOM, Axios, Material UI, React Hook Form, Yup, React Icons, and Recharts.

## Installation

```bash
npm install
npm run dev
```

## Scripts

- `npm run dev` - start the Vite development server
- `npm run build` - create a production build
- `npm run preview` - preview the production build locally
- `npm run lint` - run ESLint
- `npm run test` - run the Jest test suite
- `npm run test:watch` - run Jest in watch mode

## Environment Variables

Copy `.env.example` to `.env` and adjust the values for your environment.

## Project Structure

```text
src/
  components/
    common/          shared UI primitives and cross-cutting components
  config/            navigation and route metadata
  features/          domain modules and feature pages
    auth/
    audit/
    compliance/
    procurement/
    reports/
    risk/
    settings/
    system/
    vendor/
  hooks/             shared React hooks
  layouts/           application shells and page layouts
  mocks/             JSON fixtures for local data and testing
  routes/            router configuration
  services/          API/service abstractions
  store/             Redux store and slices
  test/              RTL/Jest setup and helpers
  theme/             Material UI theme factory
  utils/             formatters, validators, and schemas
```

## Architecture

```mermaid
flowchart LR
  UI[React 19 UI] --> ROUTER[React Router DOM]
  ROUTER --> LAYOUT[Enterprise Layouts]
  LAYOUT --> FEATURES[Feature Modules]
  FEATURES --> STORE[Redux Toolkit Store]
  FEATURES --> SERVICES[Axios Service Layer]
  STORE --> PERSIST[Redux Persist]
  STORE --> UISTATE[UI State]
  SERVICES --> MOCKS[Local JSON Mocks]
```

## Redux Flow

```mermaid
flowchart TD
  ACTION[User Action] --> DISPATCH[Dispatch Redux Action]
  DISPATCH --> SLICE[Slice Reducer]
  SLICE --> STORE[Store Update]
  STORE --> SELECTOR[useSelector / useAuth]
  SELECTOR --> COMPONENT[UI Re-render]
```

## Component Hierarchy

```mermaid
flowchart TD
  APP[App] --> PROVIDERS[Theme Provider + Error Boundary]
  PROVIDERS --> ROUTES[AppRoutes]
  ROUTES --> AUTH[Auth Layout]
  ROUTES --> SHELL[Enterprise Layout]
  SHELL --> DASH[Dashboard]
  SHELL --> PROCUREMENT[Procurement]
  SHELL --> VENDORS[Vendors]
  SHELL --> RISK[Risk Center]
  SHELL --> COMPLIANCE[Compliance Center]
  SHELL --> AUDIT[Audit Center]
  SHELL --> REPORTS[Reporting Center]
  SHELL --> SETTINGS[Settings]
```

## Routing Flow

```mermaid
flowchart TD
  ROOT[/] --> LOGIN[/login/]
  ROOT --> FORGOT[/forgot-password/]
  ROOT --> RESET[/reset-password/]
  ROOT --> PROTECTED[ProtectedRoute]
  PROTECTED --> DASHBOARD[/dashboard/]
  PROTECTED --> PROCUREMENT[/procurement/]
  PROTECTED --> VENDORS[/vendors/]
  PROTECTED --> RISK[/risk/]
  PROTECTED --> COMPLIANCE[/compliance/]
  PROTECTED --> AUDIT[/audit/]
  PROTECTED --> REPORTS[/reports/]
  PROTECTED --> SETTINGS[/settings/]
  ROOT --> FOUR_OH_FOUR[/404/]
  PROTECTED --> FORBIDDEN[/403/]
```

## Redux Flow Explanation

- `authSlice` handles login state, logout, and password reset email persistence.
- `uiSlice` manages theme mode, sidebar state, and notification counts.
- `notificationSlice` stores notification drawer state and read/unread tracking.
- `dashboardSlice` holds dashboard KPIs, charts, activities, and filter state.
- Domain slices for procurement, vendors, risk, compliance, audit, and reports keep each module isolated and scalable.
- Redux Persist keeps selected state available across refreshes.

## Routing Explanation

- Public routes:
  - `/login`
  - `/forgot-password`
  - `/reset-password`
- Protected routes:
  - `/dashboard`
  - `/procurement`
  - `/procurement/:id`
  - `/vendors`
  - `/vendors/:id`
  - `/risk`
  - `/compliance`
  - `/audit`
  - `/reports`
  - `/settings`
- `/403` shows an access denied page.
- `/404` shows the not found page.
- `ProtectedRoute` enforces authentication.
- `RoleRoute` enforces role-based access control.

## Service Layer Explanation

- `apiClient.js` centralizes Axios configuration with request and response interceptors.
- Service modules expose a stable interface for the feature layer.
- Local JSON mocks provide deterministic enterprise sample data during development and testing.
- The service boundary is ready to swap from mock data to real backend endpoints without changing UI code.

## Testing

The project includes Jest and React Testing Library coverage for:

- Components
- Redux slices
- Forms
- Services
- Hooks

Run:

```bash
npm run test
```

## Deployment

The app includes a `vercel.json` SPA rewrite configuration so client-side routing works on Vercel.

## Notes

- Dark mode and light mode are supported through the Material UI theme provider.
- The application uses responsive enterprise layouts with a collapsible sidebar, header actions, and drawer-based notifications.
- No Bootstrap dependencies are used.
