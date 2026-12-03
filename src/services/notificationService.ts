
import api from "./api";

export type NotificationType =
  | "expense_created"
  | "expense_updated"
  | "expense_deleted"
  | "group_added"
  | "payment_received";

export interface Notification {
  id: string;
  userId: string;
  name: string;
  message: string;
  type: NotificationType;
  isRead: boolean;
  createdAt: string;
  updatedAt: string;
}

export const getNotifications = async (): Promise<Notification[]> => {
  const response = await api.get(
    "/notifications"
  );

  return response.data.data;
};

export const getUnreadNotificationCount = async (): Promise<number> => {
  const response = await api.get("/notifications/unread-count");

  return response.data.data.unreadCount;
};

export const markNotificationAsRead = async (
  notificationId: string
): Promise<void> => {
  await api.patch(`/notifications/${notificationId}/read`);
};

export const markAllNotificationsAsRead = async (): Promise<void> => {
  await api.patch("/notifications/read-all");
};
