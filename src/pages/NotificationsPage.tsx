import { useEffect, useState } from "react";
import {
  Card,
  List,
  Typography,
  Button,
  Empty,
  Spin,
  Tag,
  message,
} from "antd";
import {
  BellOutlined,
  CheckOutlined,
} from "@ant-design/icons";

import {
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  type Notification,
} from "../services/notificationService";

const { Title, Text } = Typography;

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const data = await getNotifications();
      setNotifications(data);
    } catch {
      message.error("Failed to load notifications");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchNotifications();
  }, []);

  const unreadCount = notifications.filter(
    (notification) => !notification.isRead
  ).length;

  const handleMarkAsRead = async (id: string) => {
    try {
      await markNotificationAsRead(id);

      setNotifications((previous) =>
        previous.map((notification) =>
          notification.id === id
            ? { ...notification, isRead: true }
            : notification
        )
      );

      message.success("Notification marked as read");
    } catch {
      message.error("Failed to update notification");
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await markAllNotificationsAsRead();

      setNotifications((previous) =>
        previous.map((notification) => ({
          ...notification,
          isRead: true,
        }))
      );

      message.success("All notifications marked as read");
    } catch {
      message.error("Failed to update notifications");
    }
  };

  return (
    <div className="p-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <Title level={3} className="mb-1">
            <BellOutlined className="mr-2" />
            Notifications
          </Title>

          <Text type="secondary">
            You have {unreadCount} unread notifications
          </Text>
        </div>

        {unreadCount > 0 && (
          <Button
            type="primary"
            icon={<CheckOutlined />}
            onClick={handleMarkAllAsRead}
          >
            Mark all as read
          </Button>
        )}
      </div>

      <Card>
        {loading ? (
          <div className="flex justify-center py-10">
            <Spin size="large" />
          </div>
        ) : notifications.length === 0 ? (
          <Empty description="No notifications yet" />
        ) : (
          <List
            itemLayout="horizontal"
            dataSource={notifications}
            renderItem={(notification) => (
              <List.Item
                className={`rounded-lg px-3 ${
                  !notification.isRead ? "bg-blue-50" : ""
                }`}
                actions={
                  !notification.isRead
                    ? [
                        <Button
                          key="read"
                          type="link"
                          onClick={() =>
                            handleMarkAsRead(notification.id)
                          }
                        >
                          Mark as read
                        </Button>,
                      ]
                    : []
                }
              >
                <List.Item.Meta
                  title={
                    <div className="flex items-center gap-2">
                      <Text strong={!notification.isRead}>
                        {notification.name}
                      </Text>

                      {!notification.isRead && (
                        <Tag color="blue">New</Tag>
                      )}
                    </div>
                  }
                  description={
                    <div className="flex flex-col gap-1">
                      <Text>{notification.message}</Text>

                      <Text type="secondary" className="text-xs">
                        {new Date(
                          notification.createdAt
                        ).toLocaleString()}
                      </Text>
                    </div>
                  }
                />
              </List.Item>
            )}
          />
        )}
      </Card>
    </div>
  );
}
