import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {Card,Empty,Spin,Tag,Typography,message} from "antd";
import { isAxiosError } from "axios";

import {
  getGroupSettlementHistory,
  type GroupSettlement,
} from "../../services/groupService";
import { formatCurrency } from "../../utils/currency";

const { Text } = Typography;

interface GroupSettlementHistoryProps {
  groupId: string;
}

export default function GroupSettlementHistory({
  groupId,
}: GroupSettlementHistoryProps) {
  const [settlements, setSettlements] = useState<GroupSettlement[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchSettlements = async () => {
      try {
        setLoading(true);

        const response = await getGroupSettlementHistory(groupId);
        setSettlements(response);
      } catch (error) {
        if (isAxiosError(error)) {
          message.error(
            error.response?.data?.message ||
              "Failed to fetch settlement history"
          );
        } else {
          message.error("Something went wrong");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchSettlements();
  }, [groupId]);

  return (
    <Card title="Settlement History">
      {loading ? (
        <div className="flex justify-center py-8">
          <Spin />
        </div>
      ) : settlements.length === 0 ? (
        <Empty description="No settlements recorded yet" />
      ) : (
        <div className="divide-slate-100">
          {settlements.map((settlement) => {
            const paidBy = settlement.paidByUser || settlement.paidByFriend;

            const paidTo = settlement.paidToUser || settlement.paidToFriend;

            return (
              <div
              key={settlement.id}
              className="space-y-2 py-4 cursor-pointer hover:bg-gray-50 rounded-md px-2"
              onClick={() => navigate(`/settlements/${settlement.id}`)}
            >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Text>
                    <Text strong>
                      {paidBy?.name || "Unknown"}
                    </Text>
                    {" paid "}
                    <Text strong>
                      {paidTo?.name || "Unknown"}
                    </Text>
                  </Text>

                  <Text strong>
                    {formatCurrency(
                      settlement.amount,
                      settlement.currency
                    )}
                  </Text>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Tag>{settlement.paymentMethod.replace("_", " ")}</Tag>

                  <Text type="secondary" className="text-xs">
                    {new Date(
                      settlement.settlementDate
                    ).toLocaleDateString("en-IN")}
                  </Text>
                </div>

                {settlement.notes && (
                  <Text type="secondary" className="text-sm">
                    {settlement.notes}
                  </Text>
                )}
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}
