import { useEffect, useState } from "react";
import {
  Button,
  DatePicker,
  Input,
  InputNumber,
  message,
  Modal,
  Select,
  Spin,
  Typography,
} from "antd";
import { isAxiosError } from "axios";
import dayjs from "dayjs";

import {
  getExpenseDetails,
  updateExpense,
  type ExpenseDetails,
  type ExpenseCategory,
  type SplitType,
} from "../services/expenseService";

import {getGroupById, type GroupMember} from "../services/groupService";

import {paiseToRupees,rupeesToPaise} from "../utils/currency";

const { Text, Title } = Typography;

interface EditExpenseProps {
  expense: ExpenseDetails;
  open: boolean;
  onClose: () => void;
  onUpdated: (updatedExpense: ExpenseDetails) => void;
}

export default function EditExpense({
  expense,
  open,
  onClose,
  onUpdated,
}: EditExpenseProps) {
  const [initializing, setInitializing] = useState(false);
  const [updating, setUpdating] = useState(false);

  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editDate, setEditDate] = useState<dayjs.Dayjs | null>(null);
  const [editCategory, setEditCategory] =useState<ExpenseCategory>("other");
  const [editNotes, setEditNotes] = useState("");
  const [editReceiptUrl, setEditReceiptUrl] = useState("");

  const [groupMembers, setGroupMembers] = useState<GroupMember[]>([]);

  const [editAmount, setEditAmount] = useState<number | null>(null);
  const [editSplitType, setEditSplitType] = useState<SplitType>("equal");

  const [editPayers, setEditPayers] = useState<{ memberKey: string; amount: number | null }[]>([]);

  const [editSplits, setEditSplits] = useState<{ memberKey: string; value: number | null }[]>([]);

  const fromBackendAmount = (value: string | number): number => {
    const amount = Number(value);

    return expense.currency === "INR"
      ? paiseToRupees(amount)
      : amount;
  };

  const toBackendAmount = (value: number | string): string => {
    const amount = Number(value);

    return expense.currency === "INR"
      ? String(rupeesToPaise(amount))
      : String(amount);
  };

  useEffect(() => {
    if (!open) return;

    let cancelled = false;

    const initializeForm = async () => {
      setInitializing(true);
      setGroupMembers([]);

      let members: GroupMember[] = [];

      if (expense.groupId) {
        try {
          const groupData = await getGroupById(expense.groupId);
          members = groupData.members;
        } catch (error) {
          if (!cancelled) {
            if (isAxiosError(error)) {
              message.error(
                error.response?.data?.message ||
                  "Failed to fetch group members"
              );
            } else {
              message.error("Something went wrong");
            }
            onClose();
          }
          return;
        }
      }

      if (cancelled) return;

      setGroupMembers(members);
      setEditTitle(expense.title);
      setEditDescription(expense.description || "");
      setEditDate(dayjs(expense.expenseDate));
      setEditCategory(expense.category);
      setEditNotes(expense.notes || "");
      setEditReceiptUrl(expense.receiptUrl || "");

      setEditAmount(fromBackendAmount(expense.amount));
      setEditSplitType(expense.splitType);

      setEditPayers(
        expense.payers.map((payer) => ({
          memberKey: payer.userId
            ? `user:${payer.userId}`
            : `friend:${payer.friendId}`,
          amount: fromBackendAmount(payer.amountPaid),
        }))
      );

      if (expense.splitType === "equal") {
        setEditSplits([]);
      } else {
        setEditSplits(
          expense.splits.map((split) => ({
            memberKey: split.userId
              ? `user:${split.userId}`
              : `friend:${split.friendId}`,
            value:
              split.splitValue === null
                ? null
                : expense.splitType === "exact"
                  ? fromBackendAmount(split.splitValue)
                  : Number(split.splitValue),
          }))
        );
      }

      setInitializing(false);
    };

    initializeForm();

    return () => {
      cancelled = true;
    };
  }, [open, expense]);

  const getMemberKey = (member: GroupMember) => {
    return member.userId
      ? `user:${member.userId}`
      : `friend:${member.friendId}`;
  };

  const getMemberName = (member: GroupMember) => {
    return member.user?.name || member.friend?.name || "Unknown member";
  };

  const getParticipant = (member: GroupMember) => {
    if (member.userId) {
      return { userId: member.userId };
    }

    return { friendId: member.friendId! };
  };

  const handlePayerSelection = (selectedKeys: string[]) => {
    setEditPayers((current) =>
      selectedKeys.map((key) => {
        const existing = current.find(
          (payer) => payer.memberKey === key
        );

        return existing || {
          memberKey: key,
          amount: null,
        };
      })
    );
  };

  const handlePayerAmountChange = (
    memberKey: string,
    value: number | null
  ) => {
    setEditPayers((current) =>
      current.map((payer) =>
        payer.memberKey === memberKey
          ? { ...payer, amount: value }
          : payer
      )
    );
  };

  const handleSplitValueChange = (
    memberKey: string,
    value: number | null
  ) => {
    setEditSplits((current) =>
      current.map((split) =>
        split.memberKey === memberKey
          ? { ...split, value }
          : split
      )
    );
  };

  const handleSplitTypeChange = (value: SplitType) => {
    setEditSplitType(value);

    if (value === "equal") {
      setEditSplits([]);
      return;
    }

    setEditSplits(
      groupMembers.map((member) => ({
        memberKey: getMemberKey(member),
        value: null,
      }))
    );
  };

  const handleUpdateExpense = async () => {
    if (!expense) return;

    if (!editTitle.trim()) {
      message.error("Please enter an expense title");
      return;
    }

    if (editAmount === null || editAmount <= 0) {
      message.error("Please enter a valid expense amount");
      return;
    }

    if (!editDate) {
      message.error("Please select an expense date");
      return;
    }

    if (editPayers.length === 0) {
      message.error("Please select at least one payer");
      return;
    }

    const totalAmount = Number(toBackendAmount(editAmount));

    const totalPaid = editPayers.reduce(
      (sum, payer) =>
        sum + Number(toBackendAmount(payer.amount!)),
      0
    );

    if (totalPaid !== totalAmount) {
      message.error(
        "Total payer contributions must equal the expense amount"
      );
      return;
    }

    let splitsPayload:
      | {
          userId?: string;
          friendId?: string;
          splitValue: string | number;
        }[]
      | undefined;

    if (editSplitType !== "equal") {
      if (editSplits.length !== groupMembers.length) {
        message.error(
          "Please enter split details for every group member"
        );
        return;
      }

      if (
        editSplits.some(
          (split) => split.value === null || split.value < 0
        )
      ) {
        message.error(
          "Please enter valid split values for every member"
        );
        return;
      }

      const values = editSplits.map((split) => split.value!);

      if (editSplitType === "exact") {
        if (
          expense.currency !== "INR" &&
          values.some((value) => !Number.isInteger(value))
        ) {
          message.error(
            "Exact split amounts must be whole numbers"
          );
          return;
        }

        const totalSplit = values.reduce(
          (sum, value) =>
            sum + Number(toBackendAmount(value)),
          0
        );

        if (totalSplit !== totalAmount) {
          message.error(
            "The sum of exact splits must equal the expense amount"
          );
          return;
        }
      }

      if (editSplitType === "percentage") {
        const totalPercentage = values.reduce(
          (sum, value) => sum + value,
          0
        );

        if (Math.abs(totalPercentage - 100) > 0.000001) {
          message.error("Total percentage must equal 100%");
          return;
        }
      }

      if (editSplitType === "shares") {
        if (
          values.some(
            (value) => !Number.isSafeInteger(value)
          )
        ) {
          message.error("Shares must be whole numbers");
          return;
        }

        const totalShares = values.reduce(
          (sum, value) => sum + value,
          0
        );

        if (totalShares <= 0) {
          message.error(
            "Total shares must be greater than zero"
          );
          return;
        }
      }

      splitsPayload = editSplits.map((split) => {
        const member = groupMembers.find(
          (item) => getMemberKey(item) === split.memberKey
        )!;

        return {
          ...getParticipant(member),
          splitValue:
            editSplitType === "exact"
              ? toBackendAmount(split.value!)
              : split.value!,
        };
      });
    }

    const payersPayload = editPayers.map((payer) => {
      const member = groupMembers.find(
        (item) => getMemberKey(item) === payer.memberKey
      )!;

      return {
        ...getParticipant(member),
        amountPaid: toBackendAmount(payer.amount!),
      };
    });

    try {
      setUpdating(true);

      await updateExpense(expense.id, {
        title: editTitle.trim(),
        description: editDescription.trim() || null,
        expenseDate: editDate.format("YYYY-MM-DD"),
        category: editCategory,
        notes: editNotes.trim() || null,
        receiptUrl: editReceiptUrl.trim() || null,

        amount: toBackendAmount(editAmount),
        splitType: editSplitType,
        payers: payersPayload,

        ...(editSplitType !== "equal"
          ? { splits: splitsPayload }
          : {}),
      });

      const updatedExpense = await getExpenseDetails(expense.id);

      onUpdated(updatedExpense);
      onClose();

      message.success("Expense updated successfully");
    } catch (error) {
      if (isAxiosError(error)) {
        message.error(
          error.response?.data?.message ||
            "Failed to update expense"
        );
      } else {
        message.error("Something went wrong");
      }
    } finally {
      setUpdating(false);
    }
  };

  return (
    <Modal
      title="Edit Expense"
      open={open}
      onCancel={onClose}
      footer={null}
      closable={!updating}
    >
      {initializing ? (
        <div className="flex justify-center py-8">
          <Spin size="large" />
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <div>
            <Text strong>Title</Text>
            <Input
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              placeholder="Expense title"
            />
          </div>

          <div>
            <Text strong>Description</Text>
            <Input.TextArea
              value={editDescription}
              onChange={(e) =>
                setEditDescription(e.target.value)
              }
              placeholder="Description"
              rows={3}
            />
          </div>

          <div>
            <Text strong>Date</Text>
            <DatePicker
              className="w-full"
              value={editDate}
              onChange={setEditDate}
            />
          </div>

          <div>
            <Text strong>Category</Text>
            <Select
              className="w-full"
              value={editCategory}
              onChange={setEditCategory}
              options={[
                { label: "Food", value: "food" },
                { label: "Travel", value: "travel" },
                { label: "Rent", value: "rent" },
                { label: "Groceries", value: "groceries" },
                { label: "Utilities", value: "utilities" },
                { label: "Entertainment", value: "entertainment" },
                { label: "Fuel", value: "fuel" },
                { label: "Shopping", value: "shopping" },
                { label: "Medical", value: "medical" },
                { label: "Subscription", value: "subscription" },
                { label: "Other", value: "other" },
              ]}
            />
          </div>

          <div>
            <Text strong>Notes</Text>
            <Input.TextArea
              value={editNotes}
              onChange={(e) => setEditNotes(e.target.value)}
              placeholder="Additional notes"
              rows={2}
            />
          </div>

          <div>
            <Text strong>Receipt URL</Text>
            <Input
              value={editReceiptUrl}
              onChange={(e) =>
                setEditReceiptUrl(e.target.value)
              }
              placeholder="Receipt URL"
            />
          </div>

          <div className="border-t pt-4">
            <Title level={5}>Financial Information</Title>
          </div>

          <div>
            <Text strong>Amount</Text>
            <InputNumber
              className="w-full"
              min={0}
              value={editAmount}
              onChange={setEditAmount}
              placeholder="Enter amount"
            />
          </div>

          <div>
            <Text strong>Who Paid?</Text>
            <Select
              mode="multiple"
              className="w-full"
              placeholder="Select payer(s)"
              value={editPayers.map(
                (payer) => payer.memberKey
              )}
              onChange={handlePayerSelection}
              options={groupMembers.map((member) => ({
                label: getMemberName(member),
                value: getMemberKey(member),
              }))}
            />
          </div>

          {editPayers.map((payer) => {
            const member = groupMembers.find(
              (item) => getMemberKey(item) === payer.memberKey
            );

            return (
              <div key={payer.memberKey}>
                <Text strong>
                  {member ? getMemberName(member) : "Payer"} paid
                </Text>

                <InputNumber
                  className="w-full"
                  min={0}
                  precision={expense.currency === "INR" ? 2 : 0}
                  value={payer.amount}
                  onChange={(value) =>
                    handlePayerAmountChange(
                      payer.memberKey,
                      value
                    )
                  }
                  placeholder="Amount paid"
                />
              </div>
            );
          })}

          <div>
            <Text strong>Split Type</Text>
            <Select
              className="w-full"
              value={editSplitType}
              onChange={handleSplitTypeChange}
              options={[
                { label: "Equally", value: "equal" },
                { label: "Exact Amounts", value: "exact" },
                { label: "Percentage", value: "percentage" },
                { label: "Shares", value: "shares" },
              ]}
            />
          </div>

          {editSplitType !== "equal" && (
            <div className="flex flex-col gap-3">
              <Text strong>Split Details</Text>

              {groupMembers.map((member) => {
                const memberKey = getMemberKey(member);

                const split = editSplits.find(
                  (item) => item.memberKey === memberKey
                );

                return (
                  <div key={memberKey}>
                    <Text>{getMemberName(member)}</Text>

                    <InputNumber
                      className="w-full"
                      min={0}
                      value={split?.value ?? null}
                      onChange={(value) =>
                        handleSplitValueChange(memberKey, value)
                      }
                      placeholder={
                        editSplitType === "exact"
                          ? "Amount"
                          : editSplitType === "percentage"
                            ? "Percentage"
                            : "Number of shares"
                      }
                    />
                  </div>
                );
              })}
            </div>
          )}

          <div className="flex justify-end gap-2">
            <Button
              onClick={onClose}
              disabled={updating}
            >
              Cancel
            </Button>

            <Button
              type="primary"
              loading={updating}
              disabled={!expense.groupId}
              onClick={handleUpdateExpense}
            >
              Save Changes
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
