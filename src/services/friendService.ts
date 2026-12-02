import api from "./api";

export interface Friend {
  id: string;
  name: string;
  email: string | null;
  phoneNumber: string | null;
  friendUserId: string | null;
  status: "active" | "archived";
  createdAt: string;
}

export interface FriendsResponse {
  success: boolean;
  message: string;
  data: Friend[];
  pagination: {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
  };
}

export interface AddFriendInput {
  name: string;
  email?: string;
  phoneNumber?: string;
}

export const getFriends = async (
  page = 1,
  limit = 10,
  search = ""
): Promise<FriendsResponse> => {
  const response = await api.get("/friends", {
    params: {
      page,
      limit,
      search: search || undefined,
      status: "active",
    },
  });

  return response.data;
};

export const addFriend = async (
  data: AddFriendInput
): Promise<Friend> => {
  const response = await api.post("/friends", data);
  return response.data.data;
};

export interface FriendBalance {
  friendId: string;
  currency: string;
  directExpenseBalance: string;
  groupExpenseBalance: string;
  settlementAdjustment: string;
  netBalance: string;
}

export interface FriendExpense {
  id: string;
  title: string;
  description: string | null;
  amount: string;
  currency: string;
  expenseDate: string;
  category: string;
  splitType: string;
  receiptUrl: string | null;
  context: "friend" | "group";
  groupId: string | null;
  groupName: string | null;
}

export interface FriendExpensesResponse {
  Expenses: FriendExpense[];
  pagination: {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
  };
}

export const getFriendBalances = async (
  friendId: string
): Promise<FriendBalance[]> => {
  const response = await api.get(`/friends/${friendId}/balances`);
  return response.data.data;
};

export const getFriendExpenseHistory = async (
  friendId: string,
  page = 1,
  limit = 10
): Promise<FriendExpensesResponse> => {
  const response = await api.get(
    `/friends/${friendId}/Expenses`, {
      params: { page, limit },
    }
  );

  return response.data.data;
};

export interface FriendSettlement {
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
  groupId: string | null;
  friendId: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  
  paidByUser: { id: string; name: string } | null;
  paidByFriend: { id: string; name: string } | null;
  paidToUser: { id: string; name: string } | null;
  paidToFriend: { id: string; name: string } | null;
}

export const getSettlementHistory = async (
  friendId:string
) : Promise<FriendSettlement[]>=> {
  const response = await api.get(`/settlements/friends/${friendId}`);

  return response.data.data;
};

export interface FriendDetails extends Friend {
  registeredUser: {
    id: string;
    name: string;
    email: string | null;
    phoneNumber: string | null;
  };
}

export const getFriendById = async (
  friendId: string
): Promise<FriendDetails> => {
  const response = await api.get(`/friends/${friendId}`);
  return response.data.data;
};

export const inviteFriend = async (friendId: string) => {
  const response = await api.post(
    `/friends/${friendId}/invite`
  );

  return response.data;
};

export const removeFriend = async (friendId: string) => {
  const response = await api.delete(
    `/friends/${friendId}`
  );

  return response.data;
};