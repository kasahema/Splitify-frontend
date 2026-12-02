import api from "./api";

export interface Group {
  id: string;
  name: string;
  createdBy: string;
  image: string | null;
  category: string;
  status: "active" | "archived";
  createdAt: string;
  updatedAt: string;
}

export interface GroupsResponse {
  success: boolean;
  message: string;
  data: {
    groups: Group[];
    pagination: {
      page: number;
      limit: number;
      totalItems: number;
      totalPages: number;
    };
  };
}

export interface GroupFilters {
  search?: string;
  category?: string;
  status?: "active" | "archived";
  sortBy?: "name" | "category" | "createdAt";
  sortOrder?: "ASC" | "DESC";
  page?: number;
  limit?: number;
}

export const getGroups = async (
  filters: GroupFilters = {}
): Promise<GroupsResponse> => {
  const response = await api.get("/groups", {
    params: {
      page: filters.page ?? 1,
      limit: filters.limit ?? 10,
      search: filters.search || undefined,
      category: filters.category,
      status: filters.status,
      sortBy: filters.sortBy,
      sortOrder: filters.sortOrder,
    },
  });

  return response.data;
};

export interface CreateGroupInput {
  name: string;
  category: string;
  image?: string | null;
}

export const createGroup = async (data: CreateGroupInput) => {
  const response = await api.post("/groups", data);
  return response.data;
};


export interface GroupMember {
  membershipId: string;
  userId: string | null;
  friendId: string | null;
  type: "registered" | "placeholder";
  user?: {
    id: string;
    name: string;
    email: string;
    profilePhoto: string | null;
  };
  friend?: {
    id: string;
    name: string;
    email: string | null;
    phoneNumber: string | null;
  };
}

export interface GroupDetails extends Group {
  members: GroupMember[];
}

export const getGroupById = async (groupId: string) =>{

    const response = await api.get(`/groups/${groupId}`);

    return response.data.data;
}

export interface AddGroupMemberInput {
  email?: string;
  friendId?: string;
}

export const addGroupMember = async (
  groupId: string,
  data: AddGroupMemberInput
) => {
  const response = await api.post(
    `/groups/${groupId}/members`,
    data
  );

  return response.data;
};

export const removeGroupMember = async (
    groupId:string,
    membershipId:string
) =>{
    const response = await api.delete(`groups/${groupId}/members/${membershipId}`);

    return response.data;
}

export interface GroupBalanceMember {
  id: string;
  name: string;
  totalPaid: string;
  totalOwed: string;
  netBalance: string;
}

export interface GroupDebt {
  from: {
    id: string;
    name: string;
  };
  to: {
    id: string;
    name: string;
  };
  amount: string;
}

export interface GroupBalance {
  groupId: string;
  currency: string;
  members: GroupBalanceMember[];
  debts: GroupDebt[];
}

export const getGroupBalances = async (
  groupId: string
): Promise<GroupBalance[]> => {
  const response = await api.get(`/groups/${groupId}/balances`);
  return response.data.data;
};

export interface GroupExpense {
  id: string;
  title: string;
  description: string | null;
  amount: string;
  currency: string;
  expenseDate: string;
  category: string;
  receiptUrl: string | null;
  splitType: string;
  groupId: string;
  groupName: string;
}

export interface GroupExpenseHistoryResponse {
  expenses: GroupExpense[];
  pagination: {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
  };
}

export const getGroupExpenseHistory = async (
  groupId: string,
  page = 1,
  limit = 10
): Promise<GroupExpenseHistoryResponse> => {
  const response = await api.get(`/groups/${groupId}/expenses`, {
    params: { page, limit },
  });

  return response.data.data;
};

export interface UpdateGroupInput {
  name?: string;
  image?: string | null;
  category?: string;
}

export const updateGroup = async (
  groupId: string,
  data: UpdateGroupInput
) => {
  const response = await api.patch(`/groups/${groupId}`, data);
  return response.data;
};

export const archiveGroup = async (groupId: string) => {
  const response = await api.patch(`/groups/${groupId}/archive`);
  return response.data;
};

export interface SettlementParticipant {
  id: string;
  name: string;
  email: string;
}

export interface GroupSettlement {
  id: string;
  paidByUserId: string | null;
  paidByFriendId: string | null;
  paidToUserId: string | null;
  paidToFriendId: string | null;
  amount: string;
  currency: string;
  settlementDate: string;
  paymentMethod: string;
  notes: string | null;
  groupId: string;

  paidByUser: SettlementParticipant | null;
  paidByFriend: SettlementParticipant | null;
  paidToUser: SettlementParticipant | null;
  paidToFriend: SettlementParticipant | null;
  createdBy: string;
  createdAt: string;
}

export const getGroupSettlementHistory = async (
  groupId: string
): Promise<GroupSettlement[]> => {
  const response = await api.get(`/settlements/groups/${groupId}`);

  return response.data.data;
};