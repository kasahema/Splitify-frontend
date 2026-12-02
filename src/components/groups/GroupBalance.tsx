import { useEffect, useState } from "react";
import { Card, Divider, Empty, Typography, message } from "antd";
import { isAxiosError } from "axios";

import {
  getGroupBalances,
  type GroupBalance,
} from "../../services/groupService";
import { formatCurrency } from "../../utils/currency";

const { Title, Text } = Typography;

interface GroupBalancesProps {
  groupId: string;
}

export default function GroupBalances({ groupId }: GroupBalancesProps) {
  const [balances, setBalances] = useState<GroupBalance[]>([]);

  useEffect(() => {
    const fetchBalances = async () => {
      try {
        const response = await getGroupBalances(groupId);
        setBalances(response);
        console.log(response);
        
      } catch (error) {
        if (isAxiosError(error)) {
          message.error(
            error.response?.data?.message || "Failed to fetch group balances",
          );
        }
      }
    };

    fetchBalances();
  }, [groupId]);

  return (
    <Card title="Group Balances">
      {balances.length === 0 ? (
        <Empty description="No balances available yet" />
      ) : (
        <div className="space-y-6">
          {balances.map((balance) => (
            <div key={balance.currency}>
              <Title level={5}>{balance.currency}</Title>

              <div className="space-y-3">
                {balance.members.map((member) => {
                  const netBalance = Number(member.netBalance);

                  return (
                    <div
                      key={member.id}
                      className="flex items-center justify-between border-b border-slate-100 py-3"
                    >
                      <Text strong>{member.name}</Text>

                      <Text
                        strong
                        type={
                          netBalance > 0
                            ? "success"
                            : netBalance < 0
                              ? "danger"
                              : "secondary"
                        }
                      >
                        {netBalance > 0
                          ? "Gets back "
                          : netBalance < 0
                            ? "Owes "
                            : "Settled"}
                        {netBalance !== 0 &&
                          `${formatCurrency(member.netBalance, balance.currency)}`}
                        ,
                      </Text>
                    </div>
                  );
                })}
              </div>

              <Divider />

              <Title level={5}>Who owes whom?</Title>

              {balance.debts.length === 0 ? (
                <Text type="secondary">All balances are settled.</Text>
              ) : (
                <div className="space-y-3">
                  {balance.debts.map((debt, index) => (
                    <div
                      key={index}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 p-3"
                    >
                      <Text>
                        <Text strong>{debt.from.name}</Text>
                        {" owes "}
                        <Text strong>{debt.to.name}</Text>
                      </Text>

                      <Text strong>
                        {formatCurrency(debt.amount, balance.currency)}
                      </Text>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
