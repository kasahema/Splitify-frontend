import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Button,
  Card,
  Empty,
  Spin,
  Typography,
  message,
  Modal
} from "antd";
import { ArrowLeftOutlined } from "@ant-design/icons";
import { isAxiosError } from "axios";

import {
  getSettlement,
  type Settlement,
  deleteSettlement,
} from "../services/settlementService";
import { formatCurrency } from "../utils/currency";
import EditSettlement from "../components/Settlements/EditSettlement";

const { Title, Text } = Typography;

export default function SettlementDetailPage() {
  const { settlementId } = useParams();
  const navigate = useNavigate();
  const storedUser = localStorage.getItem("user");
  const currentUser = storedUser ? JSON.parse(storedUser) : null;
  const [deleting, setDeleting] = useState(false);

  const [settlement, setSettlement] = useState<Settlement | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const canManageSettlement = settlement?.createdBy === currentUser?.id;
  const [settlementRefresh, setSettlementRefresh] = useState(0);
  useEffect(() => {
    if (!settlementId) return;

    const fetchSettlement = async () => {
      try {
        setLoading(true);

        const response = await getSettlement(settlementId);
        setSettlement(response);
      } catch (error) {
        if (isAxiosError(error)) {
          message.error(
            error.response?.data?.message ||
              "Failed to fetch settlement details"
          );
        } else {
          message.error("Something went wrong");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchSettlement();
  }, [settlementId, settlementRefresh]);

  const handleDelete = () => {
    if (!settlementId) return;

    Modal.confirm({
        title: "Delete Settlement",
        content: "Are you sure you want to delete this settlement?",
        okText: "Delete",
        okType: "danger",
        cancelText: "Cancel",
        onOk: async () => {
        try {
            setDeleting(true);

            await deleteSettlement(settlementId);

            message.success("Settlement deleted successfully");

            navigate(-1);
        } catch (error) {
            if (isAxiosError(error)) {
            message.error(
                error.response?.data?.message ||
                "Failed to delete settlement"
            );
            } else {
            message.error("Something went wrong");
            }
        } finally {
            setDeleting(false);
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

  if (!settlement) {
    return (
      <Empty description="Settlement not found">
        <Button onClick={() => navigate(-1)}>
          Go Back
        </Button>
      </Empty>
    );
  }

return (
  <div className="mx-auto max-w-4xl space-y-6">
    <div>
      <Button
        type="text"
        icon={<ArrowLeftOutlined />}
        onClick={() => navigate(-1)}
      >
        Back
      </Button>

      <Title level={3}>Settlement Details</Title>
    </div>

    <Card>
      <div className="space-y-4">
        <div>
          <Text type="secondary">Amount</Text>
          <Title level={2} className="mb-0!">
            {formatCurrency(settlement.amount, settlement.currency)}
          </Title>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <Text type="secondary">Paid By</Text>
            <Title level={5}>
              {settlement.paidByUser?.name ||
                settlement.paidByFriend?.name ||
                "Unknown"}
            </Title>
          </div>

          <div>
            <Text type="secondary">Paid To</Text>
            <Title level={5}>
              {settlement.paidToUser?.name ||
                settlement.paidToFriend?.name ||
                "Unknown"}
            </Title>
          </div>

          <div>
            <Text type="secondary">Settlement Date</Text>
            <Text className="block">
              {new Date(settlement.settlementDate).toLocaleDateString("en-IN")}
            </Text>
          </div>

          <div>
            <Text type="secondary">Payment Method</Text>
            <Text className="block">
              {settlement.paymentMethod.replace("_", " ")}
            </Text>
          </div>

          <div>
            <Text type="secondary">Context</Text>
            <Text className="block">
              {settlement.groupId ? "Group Settlement" : "Friend Settlement"}
            </Text>
          </div>

          <div>
            <Text type="secondary">Created On</Text>
            <Text className="block">
              {new Date(settlement.createdAt).toLocaleDateString("en-IN")}
            </Text>
          </div>
        </div>

        {settlement.notes && (
          <div>
            <Text type="secondary">Notes</Text>
            <Text className="block">{settlement.notes}</Text>
          </div>
        )}
      </div>
    </Card>

    {canManageSettlement && (
        <div className="flex justify-end">
            <Button
            danger
            loading={deleting}
            onClick={handleDelete}
            >
            Delete Settlement
            </Button>

            <Button
            className="ml-4"
            type="primary"
            onClick={() => setIsEditModalOpen(true)}
            >
            Edit Settlement
            </Button>
        </div>
    )}
    <EditSettlement
        settlement={settlement}
        open={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        onSuccess={() => {
            setIsEditModalOpen(false);
            setSettlementRefresh((prev) => prev+1)
        }}
    />
  </div>);

}
