
import { useEffect, useState } from "react";
import {
  Avatar,
  Card,
  Empty,
  List,
  Pagination,
  Space,
  Spin,
  Tag,
  Typography,
} from "antd";
import {
  WalletOutlined,
  TeamOutlined,
  UserOutlined,
  EditOutlined,
  DeleteOutlined,
  FileTextOutlined,
} from "@ant-design/icons";

import {
  getActivities,
  type Activity,
} from "../services/activitiesService";

const { Title, Text } = Typography;

const PAGE_SIZE = 20;

const actionLabels: Record<string, string> = {
  EXPENSE_CREATED: "created an expense",
  EXPENSE_UPDATED: "updated an expense",
  EXPENSE_DELETED: "deleted an expense",

  SETTLEMENT_CREATED: "recorded a settlement",
  SETTLEMENT_UPDATED: "updated a settlement",
  SETTLEMENT_DELETED: "deleted a settlement",

  FRIEND_CREATED: "added a friend",
  FRIEND_DELETED: "removed a friend",
  FRIEND_INVITATION_SENT: "sent a friend invitation",

  GROUP_CREATED: "created a group",
  GROUP_UPDATED: "updated a group",
  GROUP_ARCHIVED: "archived a group",
  GROUP_MEMBER_ADDED: "added a group member",
  GROUP_MEMBER_REMOVED: "removed a group member",
};

const getActionLabel = (action: string) => {
  return (
    actionLabels[action] ??
    action.replaceAll("_", " ").toLowerCase()
  );
};

const getActivityIcon = (action: string) => {
  if (action.startsWith("EXPENSE")) {
    if (action.endsWith("DELETED")) return <DeleteOutlined />;
    if (action.endsWith("UPDATED")) return <EditOutlined />;
    return <WalletOutlined />;
  }

  if (action.startsWith("SETTLEMENT")) {
    if (action.endsWith("DELETED")) return <DeleteOutlined />;
    if (action.endsWith("UPDATED")) return <EditOutlined />;
    return <WalletOutlined />;
  }

  if (action.startsWith("FRIEND")) {
    if (action.endsWith("DELETED")) return <DeleteOutlined />;
    return <UserOutlined />;
  }

  if (action.startsWith("GROUP")) {
    if (action.endsWith("DELETED") || action.endsWith("ARCHIVED")) {
      return <DeleteOutlined />;
    }
    return <TeamOutlined />;
  }

  return <FileTextOutlined />;
};

const getActivityDetails = (activity: Activity) => {
  const metadata = activity.metadata ?? {};

  const details = [
    metadata.title,
    metadata.name,
    metadata.email,
    metadata.category,
    metadata.paymentMethod,
  ];

  return details.find(
    (value): value is string =>
      typeof value === "string" && value.trim().length > 0,
  );
};

const formatDate = (date: string) => {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Unknown date";
  }

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(parsedDate);
};

export default function ActivitiesPage() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchActivities = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getActivities(currentPage,PAGE_SIZE);

        setActivities(response.activities);
        setTotalItems(response.pagination.totalItems);
      } catch {
        setError("Failed to load activities. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchActivities();
  }, [currentPage]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Title level={3} className="mb-1!">
          Activities
        </Title>
        <Text type="secondary">
          Keep track of your recent activities.
        </Text>
      </div>

      {error && (
       <Text strong>{error}</Text>
      )}

      <Card>
        <Spin spinning={loading}>
          {activities.length > 0 ? (
            <>
              <List
                itemLayout="horizontal"
                dataSource={activities}
                renderItem={(activity) => {
                  const details = getActivityDetails(activity);

                  return (
                    <List.Item>
                      <List.Item.Meta
                        avatar={
                          <Avatar
                            size={42}
                            icon={getActivityIcon(activity.action)}
                          />
                        }
                        title={
                          <Space wrap>
                            <Text strong>
                              {getActionLabel(activity.action)}
                            </Text>

                            <Tag>
                              {activity.entityType}
                            </Tag>
                          </Space>
                        }
                        description={
                          <div className="flex flex-col gap-1">
                            {details && (
                              <Text>
                                {details}
                              </Text>
                            )}

                            <Text type="secondary" className="text-xs">
                              {formatDate(activity.createdAt)}
                            </Text>
                          </div>
                        }
                      />
                    </List.Item>
                  );
                }}
              />

              <div className="flex justify-end mt-6">
                <Pagination
                  current={currentPage}
                  pageSize={PAGE_SIZE}
                  total={totalItems}
                  onChange={(page) => setCurrentPage(page)}
                  showSizeChanger={false}
                />
              </div>
            </>
          ) : (
            !loading && (
              <Empty
                description="No activities yet"
              />
            )
          )}
        </Spin>
      </Card>
    </div>
  );
}
