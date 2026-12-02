import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button, Card, Spin, Typography, message, Popconfirm} from "antd";
import { ArrowLeftOutlined, DeleteOutlined, EditOutlined } from "@ant-design/icons";
import { isAxiosError } from "axios";
import EditExpense from "../components/EditExpense";

import {getExpenseDetails, type ExpenseDetails, deleteExpense,} from "../services/expenseService";

import { formatCurrency,} from "../utils/currency";

const { Title } = Typography;

export default function ExpenseDetailsPage() {
  const { expenseId } = useParams();
  const navigate = useNavigate();

  const [expense, setExpense] = useState<ExpenseDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const storedUser = localStorage.getItem("user");
  const currentUser = storedUser ? JSON.parse(storedUser) : null;
  const isExpenseCreator = currentUser?.id === expense?.createdBy;

  useEffect(() => {
    const fetchExpense = async () => {
      try {
        const data = await getExpenseDetails(expenseId!);
        setExpense(data);
      } catch (error) {
        if (isAxiosError(error)) {
          message.error(
            error.response?.data?.message || "Failed to fetch expense"
          );
        } else {
          message.error("Something went wrong");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchExpense();
  }, [expenseId]);

  const handleDeleteExpense = async () => {
    try {
        await deleteExpense(expense!.id);

        message.success("Expense deleted successfully");

        if (expense!.groupId) {
        navigate(`/groups/${expense!.groupId}`);
        } else {
        navigate(-1);
        }
    } catch (error) {
        if (isAxiosError(error)) {
        message.error(
            error.response?.data?.message || "Failed to delete expense"
        );
        } else {
        message.error("Something went wrong");
        }
    }
  };

  if (loading) {
    return <Spin size="large" />;
  }
 
    if (!expense) {
    return (
        <Card>
        <Typography.Text>Expense not found.</Typography.Text>
        <Button onClick={() => navigate(-1)}>Go Back</Button>
        </Card>
    );
    }

  return (
    <div className="p-6">
      <Button
        icon={<ArrowLeftOutlined />}
        onClick={() => navigate(-1)}
        className="mb-4"
      >
        Back
      </Button>

      <div className="mb-6">
        <Title level={3}>{expense.title}</Title>
        <Typography.Text type="secondary">
          {expense.description || "No description"}
        </Typography.Text>
      </div>

      <div className="flex gap-3 mb-4">
          <Button
              type="primary"
              icon={<EditOutlined />}
              onClick={() => setIsEditModalOpen(true)}
              disabled={!isExpenseCreator}
          >
              Edit Expense
          </Button>
  
          <Popconfirm
              title="Delete this expense?"
              description="This action cannot be undone."
              onConfirm={handleDeleteExpense}
              okText="Delete"
              cancelText="Cancel"
              okButtonProps={{ danger: true }}
          >
              <Button danger icon={<DeleteOutlined />} disabled={!isExpenseCreator}>
              Delete Expense
              </Button>
          </Popconfirm>
      </div>
      

      <Card title="Expense Information" className="mb-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Typography.Text type="secondary">Amount</Typography.Text>
            <Title level={4}>
              {formatCurrency(expense.amount, expense.currency)}
            </Title>
          </div>

          <div>
            <Typography.Text type="secondary">Date</Typography.Text>
            <Typography.Paragraph>
              {new Date(expense.expenseDate).toLocaleDateString("en-IN")}
            </Typography.Paragraph>
          </div>

          <div>
            <Typography.Text type="secondary">Category</Typography.Text>
            <Typography.Paragraph>
              {expense.category}
            </Typography.Paragraph>
          </div>

          <div>
            <Typography.Text type="secondary">Split Type</Typography.Text>
            <Typography.Paragraph>
              {expense.splitType}
            </Typography.Paragraph>
          </div>

          <div>
            <Typography.Text type="secondary">Payment Notes</Typography.Text>
            <Typography.Paragraph>
              {expense.notes || "No notes"}
            </Typography.Paragraph>
          </div>
        </div>
      </Card>

      <Card title="Payers" className="mb-4">
          {expense.payers.map((payer) => {
              const participant = payer.user || payer.friend;

              return (
              <div key={payer.id} className="flex justify-between py-2">
                  <div>
                  <Typography.Text strong>
                      {participant?.name || "Unknown"}
                  </Typography.Text>
                  <br />
                  <Typography.Text type="secondary">
                      {participant?.email}
                  </Typography.Text>
                  </div>

                  <Typography.Text strong>
                  {formatCurrency(payer.amountPaid, expense.currency)}
                  </Typography.Text>
              </div>
              );
          })}
      </Card>

      <Card title="Splits">
          {expense.splits.map((split) => {
              const participant = split.user || split.friend;

              return (
              <div key={split.id} className="flex justify-between py-2">
                  <div>
                  <Typography.Text strong>
                      {participant?.name || "Unknown"}
                  </Typography.Text>
                  <br />
                  <Typography.Text type="secondary">
                      {participant?.email}
                  </Typography.Text>
                  </div>

                  <Typography.Text strong>
                  {formatCurrency(split.amountOwed, expense.currency)}
                  </Typography.Text>
              </div>
              );
          })}
      </Card>

    <EditExpense
    expense={expense}
    open={isEditModalOpen}
    onClose={() => setIsEditModalOpen(false)}
    onUpdated={setExpense}
    />
  </div>
  );
}