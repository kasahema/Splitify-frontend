
import { useEffect, useState } from "react";
import {Card,Empty,Typography,Spin,List} from "antd";
import { isAxiosError } from "axios";
import { formatCurrency } from "../utils/currency";
import { getDashboard } from "../services/dashboardService";
import type {
  DashboardData,
  DashboardActivity,
  GroupBalance,
  CurrencyBalance,
} from "../services/dashboardService";

const { Title, Text } = Typography;

const getActivityTitle = (activity: DashboardActivity) => {
  return (
    activity.metadata.title ||
    activity.metadata.name ||
    activity.metadata.email ||
    activity.entityType
  );
};

const getActivityDescription = (activity: DashboardActivity) => {
  const amount = activity.metadata.amount;
  const currency = activity.metadata.currency;

  if (amount && currency) {
    return formatCurrency(amount, currency);
  }

  return null;
};

const formatBalances = (balances: GroupBalance[]) => {
  if (balances.length === 0) {
    return "No outstanding balance";
  }

  return balances
    .map((balance) =>
      formatCurrency(balance.netBalance, balance.currency)
    )
    .join(" · ");
};

interface User {
  id: string;
  name: string;
  email: string;
  defaultCurrency: string;
}

export default function DashboardPage() {

  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const user = JSON.parse(localStorage.getItem("user") || "null") as User;

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getDashboard();

        if (!response.success) {
          throw new Error("Unable to load dashboard data");
        }

        setDashboard(response.data);
      } catch (error) {
        if (isAxiosError(error)) {
          const backendMessage = error.response?.data?.message;

          setError(
            typeof backendMessage === "string"
              ? backendMessage
              : "Unable to load dashboard. Please try again"
          );
        }else {
          setError("Something went wrong. Please try again");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  const balanceCards:{
    title:string,
    description:string,
    key:keyof CurrencyBalance
  }[] = [
    {
      title: "Net balance",
      description: "Your overall balance",
      key: "netBalance",
    },
    {
      title: "You owe",
      description: "Amount you need to pay others",
      key: "totalYouOwe",
    },
    {
      title: "You are owed",
      description: "Amount others need to pay you",
      key: "totalOwedToYou",
    },
  ];

  return (
    <main className="min-h-screen bg-slate-50">

      <div className="mx-auto max-w-7xl px-6 py-8">
        <div className="mb-8">
          <Title level={3} className="mb-1">
            Welcome back, {user?.name || "User"}!
          </Title>

          <Text type="secondary">
            Here's an overview of your shared expenses.
          </Text>
        </div>

        {error && (
          <Text type="danger" className="block mb-6">
            {error}
          </Text>
        )}

        {loading ? (
          <div className="flex justify-center py-20">
            <Spin size="large" />
          </div>
        ) : dashboard ? (
          <>
            <Title level={4}>Overview</Title>

            <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-3">
              {balanceCards.map((item) => (
                <Card key={item.key}>
                  <Text type="secondary">{item.title}</Text>

                  <div className="my-3 space-y-2">
                    {dashboard.overallBalances.length > 0 ? (
                      dashboard.overallBalances.map((balance) => (
                        <Title
                          level={4}
                          key={balance.currency}
                        >
                          {formatCurrency(
                            balance[item.key] ?? "0",
                            balance.currency
                          )}
                        </Title>
                      ))
                    ) : (
                      <Title level={3}>
                        --
                      </Title>
                    )}
                  </div>

                  <Text type="secondary" className="text-sm">
                    {item.description}
                  </Text>
                </Card>
              ))}
            </div>

            <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-2">
              <Card>
                <Title level={4}>Recent groups</Title>

                {dashboard.groups.length > 0 ? (
                  <List
                    dataSource={dashboard.groups}
                    renderItem={(group) => (
                      <List.Item>
                        <div className="w-full">
                          <Text strong>{group.name}</Text>
                          <div>
                            <Text type="secondary" className="text-sm">
                              {formatBalances(group.balances)}
                            </Text>
                          </div>
                        </div>
                      </List.Item>
                    )}
                  />
                ) : (
                  <Empty
                    description="No groups yet"
                  />
                )}
              </Card>

              <Card>
                <Title level={4}>Recent friends</Title>

                {dashboard.friends.length > 0 ? (
                  <List
                    dataSource={dashboard.friends}
                    renderItem={(friend) => (
                      <List.Item>
                        <div className="w-full">
                          <Text strong>{friend.name}</Text>
                          <div>
                            <Text type="secondary" className="text-sm">
                              {formatBalances(friend.balances)}
                            </Text>
                          </div>
                        </div>
                      </List.Item>
                    )}
                  />
                ) : (
                  <Empty
                    description="No friends yet"
                  />
                )}
              </Card>
            </div>

            <Card>
              <div className="mb-4">
                <Title level={4} className="mb-1">
                  Recent activity
                </Title>

                <Text type="secondary">
                  Your latest expenses, settlements and other activities.
                </Text>
              </div>

              {dashboard.recentActivity.length > 0 ? (
                <List
                  dataSource={dashboard.recentActivity}
                  renderItem={(activity) => (
                    <List.Item>
                      <div className="w-full">
                        <Text strong>
                          {getActivityTitle(activity)}
                        </Text>

                        <div className="flex flex-wrap justify-between gap-2">
                          <Text type="secondary" className="text-sm">
                            {activity.action.replaceAll("_"," ")}
                          </Text>

                          <Text type="secondary" className="text-sm">
                            {new Date(activity.createdAt).toLocaleString()}
                          </Text>
                        </div>

                        <Text type="secondary">
                          {getActivityDescription(activity)}
                        </Text>
                      </div>
                    </List.Item>
                  )}
                />
              ) : (
                <Empty
                  description="No activity yet"
                />
              )}
            </Card>
          </>
        ) : null}
      </div>
    </main>
  );
}
