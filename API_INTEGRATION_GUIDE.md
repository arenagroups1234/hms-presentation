# Technical Documentation: Role Management & Subscription Plans

This documentation provides a clear overview of the current implementation and a roadmap for seamless API integration.

---

## 1. Role Management System

The system uses a Role-Based Access Control (RBAC) architecture to manage user permissions and UI visibility.

### Key Components
- **Types (`src/types/index.ts`):** Defines the `UserRole` type and `User` interface.
- **Store (`src/stores/authStore.ts`):** Manages the authentication state, role normalization, and persistence.
- **Navigation (`src/config/navigation.ts`):** Controls the sidebar menu items displayed for each role.

### Supported Roles
| Role Key | Label | Description |
| :--- | :--- | :--- |
| `super_admin` | Super Admin | System-wide access (Organizations, Global Settings). |
| `org_owner` | Organization Admin | Manages multiple hotels/restaurants under one organization. |
| `hotel_admin` | Hotel Admin | Full access to a specific hotel's operations. |
| `restaurant_admin` | Restaurant Admin | Full access to restaurant modules (Menu, Orders, Tables). |
| `manager` | Manager | Operational oversight (Rooms, Staff, Reports). |
| `receptionist` | Receptionist | Front-desk operations (Bookings, Check-in/out). |
| `staff` | Staff | Daily tasks and attendance. |
| `vendor` | Vendor | Inventory supply and invoice management. |

### API Integration for Roles
When the API returns a user object upon login, the `authStore.ts` automatically maps the role string to the frontend type.

**Expected API Response Structure:**
```json
{
  "token": "abc-123-token",
  "user": {
    "id": "user-id",
    "email": "user@example.com",
    "name": "Full Name",
    "role": "HOTEL_ADMIN",  // Case-insensitive, mapping handles variations
    "hotel_id": "hotel-123"  // Optional, for role-specific data filtering
  }
}
```

**Implementation Tip:**
To add a new role, simply add the key to `UserRole` in `src/types/index.ts` and define its navigation items in `src/config/navigation.ts`.

---

## 2. Subscription Plans

The subscription module allows Super Admins to manage pricing tiers and features for hotels.

### Current Implementation (`src/pages/Subscriptions.tsx`)
The page is already wired to interact with the backend API using `axios`.

**API Endpoints:**
- **GET** `/api/subscriptions/subscription-plans/`: List all plans.
- **POST** `/api/subscriptions/subscription-plans/`: Create a new plan.
- **PATCH** `/api/subscriptions/subscription-plans/{id}/`: Update an existing plan.
- **DELETE** `/api/subscriptions/subscription-plans/{id}/`: Delete a plan (Soft delete recommended).

### Data Mapping (Frontend vs. Backend)
The frontend maps the backend fields to a UI-friendly format:

| Frontend Field | Backend Field | Note |
| :--- | :--- | :--- |
| `name` | `name` | Plan name (e.g., "Professional"). |
| `price` | `price` | Numeric value (e.g., 7499). |
| `description` | `description` | Short summary. |
| `features` | `features` | Array of strings (e.g., `["Up to 20 Rooms", "POS"]`). |
| `code` | `code` | Slug generated from name (e.g., "starter_plan"). |

### API Integration Example (POST/PATCH Payload)
```javascript
const payload = {
  name: "Growth Plan",
  code: "growth_plan",
  plan_type: "hotel",
  price: 4999.00,
  duration_days: 30,
  description: "Perfect for growing hotels.",
  is_active: true,
  features: ["100 Rooms", "WhatsApp Integration"]
};
```

---

## 3. How to Integrate Your APIs

### Step 1: Configure Base URL
Update the `.env` file in the root directory:
```env
VITE_API_BASE_URL=https://your-api-domain.com
```

### Step 2: Use the Central API Client
Instead of raw `fetch` or `axios`, use the provided `apiClient` in `src/api/client.ts`. It automatically:
- Attaches the `Authorization: Token <key>` header.
- Redirects to `/login` if a `401 Unauthorized` error occurs.

**Example Usage:**
```typescript
import apiClient from '@/api/client';

// Fetching roles
const getRoles = async () => {
  const response = await apiClient.get('/accounts/roles/');
  return response.data;
};
```

### Step 3: Update `authStore.ts`
The login logic in `src/stores/authStore.ts` is already prepared for API connection. It attempts an API call first and only falls back to "Demo Mode" if the API is unreachable or the user matches demo credentials. To strictly use the API, you can remove the `catch` block's demo logic.

---

## Summary for Developers
- **Role changes:** Modify `src/config/navigation.ts`.
- **API calls:** Use `apiClient` from `@/api/client`.
- **Subscriptions:** Check `src/pages/Subscriptions.tsx` for existing CRUD implementation.
- **Authentication:** Token is stored in `localStorage` under the key `auth-token`.
