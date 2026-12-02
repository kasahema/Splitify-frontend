import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { isAxiosError } from "axios";
import {
  Avatar,
  Button,
  Card,
  Empty,
  List,
  message,
  Pagination,
  Spin,
  Tag,
  Typography,
  Modal,
} from "antd";
import {
  ArrowLeftOutlined,
  UserOutlined,
  MailOutlined,
  PhoneOutlined,
} from "@ant-design/icons";

import {
  getFriendById,
  getFriendBalances,
  getFriendExpenseHistory,
  inviteFriend,
  removeFriend,
} from "../services/friendService";
import FriendSettlementHistory from "../components/friends/friendSettlementHistory";
import AddSettlement from "../components/Settlements/AddSettlement";
import type { SettlementFormParticipant } from "../services/settlementService";
import AddFriendExpense from "../components/friends/AddFriendExpense";

import type {
  FriendDetails,
  FriendBalance,
  FriendExpense,
} from "../services/friendService";

import { formatCurrency } from "../utils/currency";

const { Title, Text } = Typography;

export default function FriendDetailsPage() {
  const { friendId } = useParams();
  const navigate = useNavigate();
  const storedUser = localStorage.getItem("user");
  const currentUser = storedUser ? JSON.parse(storedUser) : null;

  const [friend, setFriend] = useState<FriendDetails | null>(null);
  const [balances, setBalances] = useState<FriendBalance[]>([]);
  const [expenses, setExpenses] = useState<FriendExpense[]>([]);
  const [isAddExpenseOpen, setIsAddExpenseOpen] = useState(false);

  const [loading, setLoading] = useState(true);
  const [expenseLoading, setExpenseLoading] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  const [isAddSettlementModalOpen, setIsAddSettlementModalOpen] =
    useState(false);
  const [settlementRefreshKey, setSettlementRefreshKey] = useState(0);
  const [balanceRefreshKey, setBalanceRefreshKey] = useState(0);
  const [expenseRefreshKey, setExpenseRefreshKey] = useState(0);

  const pageSize = 10;

  useEffect(() => {
    if (!friendId) return;

    const fetchFriendDetails = async () => {
      try {
        setLoading(true);

        const [friendData, balanceData] = await Promise.all([
          getFriendById(friendId),
          getFriendBalances(friendId),
        ]);

        setFriend(friendData);
        setBalances(balanceData);
      } catch (error) {
        if (isAxiosError(error)) {
          message.error(
            error.response?.data?.message || "Failed to fetch friend details",
          );
        } else {
          message.error("something went wrong");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchFriendDetails();
  }, [friendId, balanceRefreshKey]);

  useEffect(() => {
    if (!friendId) return;

    const fetchExpenses = async () => {
      try {
        setExpenseLoading(true);

        const response = await getFriendExpenseHistory(
          friendId,
          currentPage,
          pageSize,
        );

        setExpenses(response.Expenses);
        setTotalItems(response.pagination.totalItems);
      } catch (error) {
        if (isAxiosError(error)) {
          const backendMessage = error.response?.data?.message;

          message.error(
            typeof backendMessage === "string"
              ? backendMessage
              : "Unable to fetch expenses. Please try again",
          );
        } else {
          message.error("Something went wrong. Please try again.");
        }
      } finally {
        setExpenseLoading(false);
      }
    };

    fetchExpenses();
  }, [friendId, currentPage, expenseRefreshKey]);

  const handleInvite = async () => {
    if (!friendId) return;

    try {
      await inviteFriend(friendId);
      message.success("Invitation sent successfully");
    } catch (error) {
      if (isAxiosError(error))
        message.error(
          error.response?.data?.message || "Failed to send invitation",
        );
      else message.error("something went wrong");
    }
  };

  const handleRemove = () => {
    if (!friendId) return;

    Modal.confirm({
      title: "Remove Friend",
      content: `Are you sure you want to permanently remove ${friend?.name}?`,
      okText: "Remove",
      okType: "danger",
      cancelText: "Cancel",
      onOk: async () => {
        try {
          await removeFriend(friendId);
          message.success("Friend removed successfully");
          navigate("/friends");
        } catch (error) {
          if (isAxiosError(error))
            message.error(
              error.response?.data?.message || "Failed to remove friend",
            );
          else message.error("something went wrong");
        }
      },
    });
  };

  if (loading) {
    return (
      <div className="flex min-h-80 items-center justify-center">
        <Spin size="large" />
      </div>
    );
  }

  if (!friend) {
    return (
      <Empty description="Friend details not found">
        <Button onClick={() => navigate("/friends")}>Back to Friends</Button>
      </Empty>
    );
  }

  const displayName = friend.registeredUser?.name || friend.name;
  const displayEmail = friend.registeredUser?.email || friend.email;
  const displayPhone = friend.registeredUser?.phoneNumber || friend.phoneNumber;

  const settlementParticipants: SettlementFormParticipant[] = [
    {
      userId: currentUser.id,
      name: "You",
    },
    friend.friendUserId
      ? {
          userId: friend.friendUserId,
          name: displayName,
        }
      : {
          friendId: friend.id,
          name: displayName,
        },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <Button
          type="text"
          icon={<ArrowLeftOutlined />}
          onClick={() => navigate("/friends")}
          className="mb-3"
        >
          Back to Friends
        </Button>

        <Title level={3}>Friend Details</Title>
      </div>

      <Card>
        <div className="flex flex-wrap items-center gap-5">
          <Avatar
            size={72}
            icon={<UserOutlined />}
            className="bg-blue-100 text-blue-600"
          />

          <div className="flex-1">
            <Title level={4} className="mb-2!">
              {displayName}
            </Title>

            <div className="flex flex-wrap gap-4">
              {displayEmail && (
                <Text type="secondary">
                  <MailOutlined /> {displayEmail}
                </Text>
              )}

              {displayPhone && (
                <Text type="secondary">
                  <PhoneOutlined /> {displayPhone}
                </Text>
              )}
            </div>

            <div className="mt-3">
              <Tag color={friend.friendUserId ? "green" : "blue"}>
                {friend.friendUserId ? "On Splitify" : "Not registered"}
              </Tag>

              <Tag color={friend.status === "active" ? "success" : "default"}>
                {friend.status}
              </Tag>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {!friend.friendUserId && (
                <Button
                  type="primary"
                  disabled={!friend.email}
                  onClick={handleInvite}
                >
                  Invite Friend
                </Button>
              )}

              <Button danger onClick={handleRemove}>
                Remove Friend
              </Button>
              <Button
                type="primary"
                onClick={() => setIsAddExpenseOpen(true)}
              >
                Add Expense
              </Button>

              <Button
                type="primary"
                onClick={() => setIsAddSettlementModalOpen(true)}
                disabled={
                  !balances.some((balance) => Number(balance.netBalance) !== 0)
                }
              >
                Add Settlement
              </Button>
            </div>
          </div>
        </div>
      </Card>

      <div>
        <Title level={4}>Balances</Title>

        {balances.length === 0 ? (
          <Card>
            <Empty description="No outstanding balances" />
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {balances.map((balance) => {
              const netBalance = Number(balance.netBalance);

              const balanceLabel =
                netBalance > 0
                  ? "Owes you"
                  : netBalance < 0
                    ? "You owe"
                    : "Settled up";

              return (
                <Card key={balance.currency}>
                  <Text type="secondary">{balance.currency} Balance</Text>

                  <Title level={3} className="mb-4!">
                    <p>{balanceLabel}</p>
                    <p>
                      {formatCurrency(balance.netBalance, balance.currency)}
                    </p>
                  </Title>

                  <div className="space-y-2">
                    <div className="flex justify-between gap-2">
                      <Text type="secondary">Direct expenses</Text>
                      <Text>
                        {formatCurrency(
                          balance.directExpenseBalance,
                          balance.currency,
                        )}
                      </Text>
                    </div>

                    <div className="flex justify-between gap-2">
                      <Text type="secondary">Group expenses</Text>
                      <Text>
                        {formatCurrency(
                          balance.groupExpenseBalance,
                          balance.currency,
                        )}
                      </Text>
                    </div>

                    <div className="flex justify-between gap-2">
                      <Text type="secondary">Settlement adjustment</Text>
                      <Text>
                        {formatCurrency(
                          balance.settlementAdjustment,
                          balance.currency,
                        )}
                      </Text>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      <Card title="Expense History">
        <Spin spinning={expenseLoading}>
          {expenses.length === 0 && !expenseLoading ? (
            <Empty description="No expenses found" />
          ) : (
            <List
              itemLayout="horizontal"
              dataSource={expenses}
              renderItem={(expense) => (
                <List.Item 
                className="hover:pointer"
                onClick={() => navigate(`/expenses/${expense.id}`)}
                >
                  <List.Item.Meta
                    title={
                      <div className="flex flex-wrap items-center gap-2">
                        <Text strong>{expense.title}</Text>

                        <Tag
                          color={
                            expense.context === "group" ? "purple" : "blue"
                          }
                        >
                          {expense.context === "group"
                            ? expense.groupName || "Group"
                            : "Direct"}
                        </Tag>
                      </div>
                    }
                    description={
                      <div className="mt-1 space-y-1">
                        <Text type="secondary" className="block">
                          {new Date(expense.expenseDate).toLocaleDateString()}
                        </Text>

                        <Text type="secondary" className="block">
                          Category: {expense.category} · Split:{" "}
                          {expense.splitType}
                        </Text>
                      </div>
                    }
                  />

                  <Text strong>
                    {formatCurrency(expense.amount, expense.currency)}
                  </Text>
                </List.Item>
              )}
            />
          )}
        </Spin>

        {totalItems > pageSize && (
          <div className="mt-5 flex justify-end">
            <Pagination
              current={currentPage}
              pageSize={pageSize}
              total={totalItems}
              showSizeChanger={false}
              onChange={setCurrentPage}
            />
          </div>
        )}
      </Card>

      <AddFriendExpense
        friend={friend}
        open={isAddExpenseOpen}
        onClose={() => setIsAddExpenseOpen(false)}
        onSuccess={() => {
          setIsAddExpenseOpen(false);
          setBalanceRefreshKey((current) => current + 1);
          setExpenseRefreshKey((curr) => curr+1)
        }}
      />
      <FriendSettlementHistory
        key={`settlements-${settlementRefreshKey}`}
        friendId={friendId}
      />
      <AddSettlement
        participants={settlementParticipants}
        friendId={friendId!}
        open={isAddSettlementModalOpen}
        onClose={() => setIsAddSettlementModalOpen(false)}
        onSuccess={() => {
          setIsAddSettlementModalOpen(false);
          setSettlementRefreshKey((current) => current + 1);
          setBalanceRefreshKey((current) => current + 1);
        }}
      />
    </div>
  );
}
