import api from "./api";

export type PaymentMethod =
  | "cash"
  | "upi"
  | "bank_transfer"
  | "card"
  | "wallet"
  | "other";

export interface CreateSettlementInput {
  paidByUserId?: string | null;
  paidByFriendId?: string | null;
  paidToUserId?: string | null;
  paidToFriendId?: string | null;
  amount: string;
  currency: string;
  settlementDate: string;
  paymentMethod: PaymentMethod;
  notes?: string | null;
  groupId?: string | null;
  friendId?: string | null;
}

export interface SettlementParticipant {
  id: string;
  name: string;
  email: string;
}

export interface Settlement {
  id: string;
  paidByUserId: string | null;
  paidByFriendId: string | null;
  paidToUserId: string | null;
  paidToFriendId: string | null;
  amount: string;
  currency: string;
  settlementDate: string;
  paymentMethod: PaymentMethod;
  notes: string | null;
  groupId: string | null;
  friendId: string | null;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  paidByUser?: SettlementParticipant | null;
  paidByFriend?: SettlementParticipant | null;
  paidToUser?: SettlementParticipant | null;
  paidToFriend?: SettlementParticipant | null;
}

export type UpdateSettlementInput = Partial<
  Pick<
    CreateSettlementInput,
    "amount" | "settlementDate" | "paymentMethod" | "notes"
  >
>;

export type SettlementFormParticipant =
  | {
      userId: string;
      name: string;
    }
  | {
      friendId: string;
      name: string;
};

export const createSettlement = async (data: CreateSettlementInput) => {
  const response = await api.post("/settlements", data);
  return response.data;
};

export const getSettlement = async (
  settlementId: string
): Promise<Settlement> => {
  const response = await api.get(`/settlements/${settlementId}`);
  return response.data.data;
};

export const updateSettlement = async (
  settlementId: string,
  data: UpdateSettlementInput
) => {
  const response = await api.patch(`/settlements/${settlementId}`, data);
  return response.data;
};

export const deleteSettlement = async (settlementId: string) => {
  const response = await api.delete(`/settlements/${settlementId}`);
  return response.data;
};

export const getFriendSettlementHistory = async (
  friendId: string
): Promise<Settlement[]> => {
  const response = await api.get(`/settlements/friends/${friendId}`);
  return response.data.data;
};

export const getGroupSettlementHistory = async (
  groupId: string
): Promise<Settlement[]> => {
  const response = await api.get(`/settlements/groups/${groupId}`);
  return response.data.data;
};
