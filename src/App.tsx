
import { Navigate, Route, Routes } from "react-router-dom";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignUpPage"
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import ResetPasswordPage from "./pages/resetPasswordPage";
import DashboardPage from "./pages/DashBoardPage";

import ProtectedRoute from "./components/ProtectedRoutes";
import AppLayout from "./components/AppLayout";
import ProfilePage from "./pages/ProfilePage";
import FriendsPage from "./pages/FriendsPage";
import FriendDetailsPage from "./pages/FriendDetailPage";
import GroupsPage from "./pages/GroupsPage";
import GroupDetailsPage from "./pages/GroupDetailPage";
import ExpenseDetailPage from "./pages/ExpenseDetailPage";
import SettlementDetailPage from "./pages/SettlementDetailPage";
import Activities from "./pages/ActivitiesPage";
import NotificationsPage from "./pages/NotificationsPage";

export default function App() {
  return (
    <Routes>
      
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signUp" element={<SignupPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />

      <Route element={<ProtectedRoute />} >
        <Route element={<AppLayout />}>
          <Route path="/friends/:friendId" element={<FriendDetailsPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/friends" element={<FriendsPage />} />
          <Route path="/groups" element={<GroupsPage />}/>
          <Route path="/groups/:groupId" element={<GroupDetailsPage />}/>
          <Route path="/expenses/:expenseId" element={<ExpenseDetailPage />} />
          <Route path="/settlements/:settlementId" element={<SettlementDetailPage />}/>
          <Route path="/activities" element={<Activities />}/>
          <Route path="/notifications" element={<NotificationsPage />} />
          
        </Route>
      </Route>

    </Routes>
  );
}
