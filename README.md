# Splitify – Frontend

Splitify is a shared expense management application that helps friends, roommates, families, and groups track expenses, split bills, manage balances, and settle payments.

The frontend is built using React and TypeScript, with Ant Design for UI components and Tailwind CSS for styling.

## Features

### Authentication
- User registration and login.
- JWT-based authentication.
- Protected routes for authenticated users.
- Forgot password functionality.
- Automatic logout when the authentication token expires.

### Dashboard
- Overview of overall balances.
- Group summaries.
- Recent activities.

### Friends Management
- Add friends.
- View friend details.
- Track expenses shared with friends.
- View balances and settlement history.
- Add expenses and settlements between friends.

### Groups Management
- Create and manage expense groups.
- Edit group details.
- Add and remove group members.
- Support for registered and unregistered members.
- Archive groups.
- View group members and balances.
- View group expense and settlement history.

### Expense Management
- Add expenses between friends or within groups.
- Edit and delete expenses.
- Support for multiple payers.
- Multiple split types:
  - Equal split
  - Exact amount split
  - Percentage split
  - Shares-based split
- Support for different currencies.
- Expense details and history.

### Settlements
- Record settlements between participants.
- Support for group and friend settlements.
- View settlement history.

### Activities
- View user-related activities.
- Paginated activity history.

### Currency Handling
- Support for multiple currencies.
- INR amounts are converted between paise (backend) and rupees (frontend).
- Currency formatting using JavaScript's `Intl.NumberFormat`.

## Tech Stack

| Technology | Purpose |
|---|---|
| React 19 | Frontend library |
| TypeScript | Type safety |
| Vite | Development server and build tool |
| Ant Design | UI component library |
| Tailwind CSS v4 | Styling |
| React Router DOM | Client-side routing |
| Axios | HTTP requests and API communication |
| React Hook Form | Form management |
| Day.js | Date handling |

## Project Structure

```text
src/
├── assets/
├── components/
│   ├── groups/
│   │   ├── AddGroupExpense.tsx
│   │   ├── AddGroupMember.tsx
│   │   ├── EditGroup.tsx
│   │   ├── GroupBalance.tsx
│   │   ├── GroupExpenseHistory.tsx
│   │   └── GroupSettlementHistory.tsx
│   ├── Settlements/
│   │   └── AddSettlement.tsx
│   └── layout/
│       ├── AppLayout.tsx
│       ├── Header.tsx
│       └── Sidebar.tsx
├── pages/
│   ├── DashboardPage.tsx
│   ├── FriendsPage.tsx
│   ├── FriendDetailsPage.tsx
│   ├── GroupsPage.tsx
│   ├── GroupDetailsPage.tsx
│   ├── ExpenseDetailsPage.tsx
│   ├── ActivitiesPage.tsx
│   └── ProfilePage.tsx
├── services/
│   ├── api.ts
│   ├── authService.ts
│   ├── dashboardService.ts
│   ├── friendService.ts
│   ├── groupService.ts
│   ├── expenseService.ts
│   └── settlementService.ts
├── utils/
│   └── currency.ts
├── App.tsx
└── main.tsx
```

*The structure above shows the main application modules *


## Authentication Flow

1. Users register or log in through the authentication pages.
2. The backend validates credentials and returns a JWT token and user information.
3. The frontend stores authentication information in localStorage.
4. Axios attaches the JWT token to authenticated API requests.
5. Protected routes verify authentication before allowing access.
6. If the backend returns an unauthorized response due to an invalid or expired token, the frontend clears authentication data and redirects the user to login.

## Backend Integration

Splitify frontend communicates with a separate backend application through REST APIs.

The backend is responsible for:
- Authentication and authorization.
- User and friend management.
- Group management.
- Expense creation and calculations.
- Balance calculations.
- Settlement management.
- Activity tracking.

All primary application data is managed by the backend and its PostgreSQL database.

## Currency Conversion

The backend stores INR amounts in paise, whereas the frontend displays amounts in rupees.

The currency utility functions handle this conversion:

```typescript
// Paise to Rupees
paiseToRupees(10000); // 100

// Rupees to Paise
rupeesToPaise(100); // 10000

// Format currency
formatCurrency(100, "INR"); 
```

This ensures consistent currency handling between the frontend and backend.

## Application Architecture

The application follows a component-based architecture.

- **Pages:** Handle individual application screens and coordinate data fetching.
- **Components:** Handle reusable UI sections and independent features.
- **Services:** Handle API communication with the backend.
- **Utils:** Contain reusable helper functions such as currency conversion.

The application uses React hooks for local component state and lifecycle management.

---