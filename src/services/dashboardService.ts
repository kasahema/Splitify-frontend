import api from "./api";

export interface CurrencyBalance {
  currency: string;
  totalOwedToYou?: string;
  totalYouOwe?: string;
  netBalance: string;
}

export interface GroupBalance {
  currency: string;
  netBalance: string;
}

export interface DashboardGroup {
  id: string;
  name: string;
  createdAt: string;
  balances: GroupBalance[];
}

export interface DashboardFriend {
  id: string;
  name: string;
  balances: GroupBalance[];
}

export interface ActivityMetadata {
  title?: string;
  amount?: string;
  currency?: string;
  splitType?: string;
  email?: string;
  name?: string;
  category?: string;
  paymentMethod?: string;
  userId?: string | null;
  friendId?: string | null;
}

export interface DashboardActivity {
  id: string;
  actorUserId: string;
  action: string;
  entityType: string;
  entityId: string;
  groupId: string | null;
  friendId: string | null;
  metadata: ActivityMetadata;
  createdAt: string;
}

export interface DashboardData {
  overallBalances: CurrencyBalance[];
  groups: DashboardGroup[];
  friends: DashboardFriend[];
  recentActivity: DashboardActivity[];
}

export const getDashboard = async () =>{
    
    const response = await api.get("/dashboard");
    return response.data;
}