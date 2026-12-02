import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {Card,Empty,Spin,Tag,Typography,message} from "antd";
import { isAxiosError } from "axios";

import {getSettlementHistory, type FriendSettlement } from "../../services/friendService";
import { formatCurrency } from "../../utils/currency";

const { Text } = Typography;

interface FriendSettlementHistoryProps {
  friendId: string | undefined;
}

export default function FriendSettlementHistory({
  friendId,
}: FriendSettlementHistoryProps) {
  const navigate = useNavigate();
  const [settlements, setSettlements] = useState<FriendSettlement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSettlements = async () => {
      try {
        setLoading(true);

        const response = await getSettlementHistory(friendId!);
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
  }, [friendId]);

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

            const paidByName =
              settlement.paidByUser?.name ||
              settlement.paidByFriend?.name;

            const paidToName =
              settlement.paidToUser?.name ||
              settlement.paidToFriend?.name;

            return (
              <div
                key={settlement.id}
                className="space-y-2 py-4 cursor-pointer hover:bg-gray-50 rounded-md px-2"
                onClick={() => navigate(`/settlements/${settlement.id}`)}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Text>
                    <Text strong>{paidByName}</Text>
                    {" paid "}
                    <Text strong>{paidToName}</Text>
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
