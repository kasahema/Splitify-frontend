import { useEffect, useState } from "react";
import {
  Card,
  Empty,
  Pagination,
  Spin,
  Tag,
  Typography,
  message,
} from "antd";
import { isAxiosError } from "axios";
import { useNavigate } from "react-router-dom";

import {
  getGroupExpenseHistory,
  type GroupExpense,
} from "../../services/groupService";
import { formatCurrency } from "../../utils/currency";

const { Text } = Typography;

interface GroupExpenseHistoryProps {
  groupId: string;
}

export default function GroupExpenseHistory({
  groupId,
}: GroupExpenseHistoryProps) {
  const [expenses, setExpenses] = useState<GroupExpense[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  const navigate = useNavigate();

  const limit = 10;

  useEffect(() => {
    const fetchExpenses = async () => {
      try {
        setLoading(true);

        const response = await getGroupExpenseHistory(
          groupId,
          page,
          limit
        );

        setExpenses(response.expenses);
        setTotalItems(response.pagination.totalItems);
      } catch (error) {
        if (isAxiosError(error)) {
          message.error(
            error.response?.data?.message ||
              "Failed to fetch expense history"
          );
        }
      } finally {
        setLoading(false);
      }
    };

    fetchExpenses();
  }, [groupId, page]);

  return (
    <Card title="Expense History">
      {loading ? (
        <div className="flex justify-center py-10">
          <Spin />
        </div>
      ) : expenses.length === 0 ? (
        <Empty description="No expenses added yet" />
      ) : (
        <>
          <div className="divide-y divide-slate-100">
            {expenses.map((expense) => (
              <div
                key={expense.id}
                onClick={() => navigate(`/expenses/${expense.id}`)}
                className="flex flex-wrap items-center justify-between gap-3 py-4"
              >
                <div className="min-w-0 space-y-1">
                  <Text strong className="block">
                    {expense.title}
                  </Text>

                  {expense.description && (
                    <Text type="secondary" className="block text-sm">
                      {expense.description}
                    </Text>
                  )}

                  <div className="flex flex-wrap items-center gap-2">
                    <Tag>{expense.category}</Tag>
                    <Text type="secondary" className="text-xs">
                      {new Date(expense.expenseDate).toLocaleDateString(
                        "en-IN"
                      )}
                    </Text>
                  </div>
                </div>

                <Text strong>
                  {formatCurrency(expense.amount, expense.currency)}
                </Text>
              </div>
            ))}
          </div>

          <div className="flex justify-end pt-4">
            <Pagination
              current={page}
              pageSize={limit}
              total={totalItems}
              onChange={(nextPage) => setPage(nextPage)}
              showSizeChanger={false}
              size="small"
            />
          </div>
        </>
      )}
    </Card>
  );
}
