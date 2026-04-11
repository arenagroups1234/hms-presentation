# Hotel Management Software (HMS) Documentation

## 1. Project Overview
The Hotel Management Software (HMS) is a comprehensive, multi-tenant SaaS platform designed to streamline hotel operations. It caters to various stakeholders including Super Admins, Hotel Admins, Managers, Receptionists, and Staff, providing tools for room management, bookings, guest relations, inventory, housekeeping, and more.

## 2. Technology Stack
- **Frontend Framework:** [React 18](https://reactjs.org/) with [Vite](https://vitejs.dev/)
- **Programming Language:** [TypeScript](https://www.typescriptlang.org/)
- **Styling:** [Tailwind CSS](https://tailwindcss.com/)
- **UI Components:** [shadcn/ui](https://ui.shadcn.com/) (based on [Radix UI](https://www.radix-ui.com/))
- **State Management:** [Zustand](https://docs.pmnd.rs/zustand/getting-started/introduction)
- **Data Fetching:** [TanStack Query (React Query)](https://tanstack.com/query/latest)
- **Form Handling:** [React Hook Form](https://react-hook-form.com/) with [Zod](https://zod.dev/) validation
- **Routing:** [React Router Dom v6](https://reactrouter.com/)
- **Icons:** [Lucide React](https://lucide.dev/)
- **HTTP Client:** [Axios](https://axios-http.com/)

## 3. Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher)
- [npm](https://www.npmjs.com/) or [Bun](https://bun.sh/)

### Installation
1. Navigate to the project directory:
   ```bash
   cd Hotel-managment-software
   ```
2. Install dependencies:
   ```bash
   npm install
   # or
   bun install
   ```

### Running the Application
To start the development server:
```bash
npm run dev
# or
bun dev
```
The application will be available at `http://localhost:5173`.

### Building for Production
To create a production build:
```bash
npm run build
# or
bun run build
```

## 4. Architecture & Design Patterns

### 4.1. Routing & Layout
The application uses `react-router-dom` for navigation. Most routes are wrapped in a `DashboardLayout` component, which provides a consistent UI including the `AppSidebar` and `TopNav`.

- **Entry Point:** `src/main.tsx`
- **Root Component:** `src/App.tsx` (Contains all route definitions)
- **Layouts:** `src/components/layout/`

### 4.2. State Management
- **Auth Store:** `src/stores/authStore.ts` manages user sessions, roles, and demo login logic.
- **UI Store:** `src/stores/uiStore.ts` manages global UI state like sidebar collapse and theme (light/dark).
- **React Query:** Used for server state management (currently prepared for API integration).

### 4.3. UI Layer & Components
The project follows a component-based architecture using `shadcn/ui` primitives.
- **Common Components:** Reusable high-level components like `DataTable`, `ModalForm`, and `StatCard` are located in `src/components/common/`.
- **UI Primitives:** Low-level accessible components (Buttons, Inputs, Dialogs) are in `src/components/ui/`.

### 4.4. Role-Based Access Control (RBAC)
Navigation and available features are dynamically adjusted based on the user's role defined in `src/config/navigation.ts`.
- **Roles:** `super_admin`, `hotel_admin`, `manager`, `receptionist`, `staff`, `vendor`.

## 5. Project Structure
```text
src/
├── api/             # API client configuration (Axios)
├── components/      # Reusable UI components
│   ├── common/      # Generic components (DataTable, Modal, etc.)
│   ├── dashboard/   # Role-specific dashboard views
│   ├── layout/      # Layout components (Sidebar, TopNav, DashboardLayout)
│   ├── ui/          # shadcn/ui primitive components
│   └── ...          # Module-specific components (hotels, plans, etc.)
├── config/          # Application configuration (navigation, etc.)
├── data/            # Mock data for development and demonstration
├── hooks/           # Custom React hooks (use-mobile, use-toast, etc.)
├── lib/             # Utility functions and helper libraries (utils.ts)
├── pages/           # Page-level components (Routes)
├── stores/          # Zustand store definitions (auth, ui)
├── types/           # TypeScript interface and type definitions
└── test/            # Test setup and example tests
```

## 6. Core Modules & Features
- **Dashboard:** Role-based overview of KPIs and activities.
- **Hotel Management:** Multi-hotel management for Super Admins.
- **Room Management:** Track status, types, and pricing.
- **Booking System:** Manage reservations, check-ins, and payments.
- **Inventory & Vendors:** Supply chain and vendor relationship management.
- **Staff & Housekeeping:** Shift management and task assignment.
- **Reports & Analytics:** Financial and operational insights.

## 7. Development Workflow

### Authentication (Demo Mode)
Users can log in using predefined demo emails (e.g., `superadmin@hotel.com`, `admin@grandhotel.com`). The auth state is persisted in `localStorage`.

### Data Management
- **Mock Data:** Centralized in `src/data/mockData.ts`.
- **Types:** Centralized in `src/types/index.ts` to ensure full-stack type safety.

### Styling
- **Tailwind CSS:** Used for all styling, following a utility-first approach.
- **Theming:** Supports Light and Dark modes via `uiStore` and CSS variables.

## 8. Roadmap & Future Improvements
1. **Backend Integration:** Replace mock data with a real REST/GraphQL API.
2. **Real-time Updates:** Integrate WebSockets for live notifications.
3. **Advanced Booking:** Implement a visual calendar/Gantt chart for room bookings.
4. **Mobile Optimization:** Further enhance the mobile experience for staff roles.

---
*Last Updated: April 8, 2026*
