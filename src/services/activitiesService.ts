import api from "./api";
export interface Activity {
  id: string;
  actorUserId: string;
  action: string;
  entityType: string;
  entityId: string;
  groupId: string | null;
  friendId: string | null;
  metadata: {
    title?: string;
    name?: string;
    amount?: string;
    currency?: string;
    splitType?: string;
    paymentMethod?: string;
    email?: string;
    category?: string;
    isRegisteredUser?: boolean;
    userId?: string | null;
    friendId?: string | null;
  };
  createdAt: string;
}

export interface ActivityResponse {
  success: boolean;
  activities: Activity[];
  pagination: {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
  };
}

export const getActivities = async (
  page: number,
  limit: number,
): Promise<ActivityResponse> => {
  const response = await api.get<ActivityResponse>("/activities", {
    params: { page, limit },
  });

  return response.data;
};