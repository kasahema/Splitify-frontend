import { useState } from "react";
import {
  Modal,
  Input,
  InputNumber,
  Select,
  DatePicker,
  Button,
  message,
  Divider,
  Typography,
} from "antd";
import dayjs from "dayjs";
import { isAxiosError } from "axios";

import {
  createGroupExpense,
  type ExpenseCategory,
  type SplitType,
  type ExpensePayerInput,
  type ExpenseSplitInput,
} from "../../services/expenseService";

import {type GroupMember} from "../../services/groupService";
import { rupeesToPaise } from "../../utils/currency";

const { Text } = Typography;

interface AddGroupExpenseProps {
  groupId: string;
  members: GroupMember[];
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const categories: { label: string; value: ExpenseCategory }[] = [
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
];

const splitTypes = [
  { label: "Equally", value: "equal" },
  { label: "Exact Amounts", value: "exact" },
  { label: "By Percentage", value: "percentage" },
  { label: "By Shares", value: "shares" },
];

export default function AddGroupExpense({
  groupId,
  members,
  open,
  onClose,
  onSuccess,
}: AddGroupExpenseProps) {

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState<number | null>(null);
  const [currency, setCurrency] = useState("INR");
  const [expenseDate, setExpenseDate] = useState(dayjs());
  const [category, setCategory] = useState<ExpenseCategory>("other");
  const [notes, setNotes] = useState("");
  const [receiptUrl, setReceiptUrl] = useState("");

  const [payers, setPayers] = useState<
    { memberKey: string; amount: number | null }[]
  >([]);

  const [splitType, setSplitType] = useState<SplitType>("equal");

  const [splits, setSplits] = useState<
    { memberKey: string; value: number | null }[]
  >([]);

  const [saving, setSaving] = useState(false);

  const getMemberKey = (member: GroupMember) => {
    return member.userId
      ? `user:${member.userId}`
      : `friend:${member.friendId}`;
  };

  const getMemberName = (member: GroupMember) => {
    return member.user?.name || member.friend?.name || "Unknown member";
  };

  const getParticipant = (member: GroupMember) => {
    return {
      name: getMemberName(member),
      ...(member.userId
        ? { userId: member.userId }
        : { friendId: member.friendId! }),
    };
  };

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setAmount(null);
    setCurrency("INR");
    setExpenseDate(dayjs());
    setCategory("other");
    setNotes("");
    setReceiptUrl("");
    setPayers([]);
    setSplitType("equal");
    setSplits([]);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handlePayerSelection = (selectedKeys: string[]) => {
    setPayers((current) =>
      selectedKeys.map((key) => {
        const existing = current.find(
          (payer) => payer.memberKey === key
        );

        return existing || { memberKey: key, amount: null };
      })
    );
  };

  const handlePayerAmountChange = (
    memberKey: string,
    value: number | null
  ) => {
    setPayers((current) =>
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
    setSplits((current) =>
      current.map((split) =>
        split.memberKey === memberKey
          ? { ...split, value }
          : split
      )
    );
  };

  const handleSplitTypeChange = (value: SplitType) => {
    setSplitType(value);

    if (value === "equal") {
      setSplits([]);
      return;
    }

    setSplits(
      members.map((member) => ({
        memberKey: getMemberKey(member),
        value: null,
      }))
    );
  };

  const toBackendAmount = (value: number): string => {
    return currency === "INR"
        ? String(rupeesToPaise(value))
        : String(Math.round(value));
  };

  const handleSubmit = async () => {

    if (!title.trim()) {
      message.error("Please enter an expense title");
      return;
    }

    if (!amount || amount <= 0) {
      message.error("Please enter a valid expense amount");
      return;
    }

    if (currency !== "INR" &&
      ( !Number.isInteger(amount) ||
        payers.some((payer) =>
        payer.amount !== null && !Number.isInteger(payer.amount)
        ) ||
        (
        splitType === "exact" &&
        splits.some((split) =>
            split.value !== null && !Number.isInteger(split.value)
        )
        )
    )
    ) {
        message.error(
            "USD and EUR amounts must be whole numbers"
        );
        return;
    }

    if (members.length === 0) {
      message.error("Add group members before creating an expense");
      return;
    }

    if (payers.length === 0) {
      message.error("Please select who paid");
      return;
    }

    if (payers.some((payer) => !payer.amount || payer.amount <= 0)) {
      message.error("Enter a valid amount for every payer");
      return;
    }

    const totalPaid = payers.reduce(
      (sum, payer) => sum + (payer.amount || 0),
      0
    );

    if (totalPaid !== Number(toBackendAmount(amount))) {
    message.error("Total paid amount must equal expense amount");
    return;
    }

    if (splitType !== "equal") {
      if (splits.length !== members.length) {
        message.error("All group members must be included in the split");
        return;
      }

      if (splits.some((split) => split.value === null || split.value < 0)) {
        message.error("Enter a valid split value for every member");
        return;
      }

      if (splitType === "exact") {
        const totalSplit = splits.reduce(
          (sum, split) => sum + Number(toBackendAmount(split.value || 0)),
          0
        );

        if (totalSplit !== Number(toBackendAmount(totalSplit))) {
          message.error("Exact split amounts must equal expense amount");
          return;
        }
      }

      if (splitType === "percentage") {
        const totalPercentage = splits.reduce(
          (sum, split) => sum + (split.value || 0),
          0
        );

        if (Math.abs(totalPercentage - 100) > 0.000001) {
          message.error("Total percentage must equal 100%");
          return;
        }
      }

      if (splitType === "shares") {
        if (splits.some(
          (split) => !Number.isSafeInteger(split.value)
        )) {
          message.error("Shares must be whole numbers");
          return;
        }

        if (splits.every((split) => split.value === 0)) {
          message.error("Total shares must be greater than zero");
          return;
        }
      }
    }

    const payerPayload: ExpensePayerInput[] = payers.map((payer) => {
      const member = members.find(
        (item) => getMemberKey(item) === payer.memberKey
      )!;

      return {
        ...getParticipant(member),
        amountPaid: toBackendAmount(payer.amount!),
      };
    });

    let splitPayload: ExpenseSplitInput[] | undefined;
    if (splitType !== "equal") {
      splitPayload = splits.map((split) => {
        const member = members.find(
          (item) => getMemberKey(item) === split.memberKey
        )!;

        return {
          ...getParticipant(member),
          splitValue:
            splitType === "exact"
              ? toBackendAmount(split.value!)
              : split.value!,
        };
      });
    }

    try {
      setSaving(true);

      await createGroupExpense({
        title: title.trim(),
        description: description.trim() || null,
        amount: toBackendAmount(amount),
        currency,
        expenseDate: expenseDate.toISOString(),
        category,
        splitType,
        groupId,
        receiptUrl: receiptUrl.trim() || null,
        notes: notes.trim() || null,
        payers: payerPayload,
        ...(splitPayload ? { splits: splitPayload } : {}),
      });

      message.success("Expense added successfully");
      resetForm();
      onSuccess();
    } catch (error) {
      if (isAxiosError(error)) {
        message.error(
          error.response?.data?.message || "Failed to add expense"
        );
      } else {
        message.error("Something went wrong");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      title="Add Expense"
      open={open}
      onCancel={handleClose}
      footer={null}
      destroyOnHidden
      width={600}
    >
      <div className="max-h-[70vh] space-y-4 overflow-y-auto pr-2">
        <div>
          <Text strong>Expense Title</Text>
          <Input
            placeholder="e.g. Dinner"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={255}
          />
        </div>

        <div>
          <Text strong>Description</Text>
          <Input.TextArea
            rows={2}
            placeholder="Optional description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <div>
          <Text strong>Amount</Text>
          <InputNumber
            className="w-full"
            min={0.01}
            precision={2}
            value={amount}
            onChange={setAmount}
            placeholder="Enter amount"
          />
        </div>

        <div>
          <Text strong>Currency</Text>
          <Select
            className="w-full"
            value={currency}
            onChange={setCurrency}
            options={[
              { label: "INR (₹)", value: "INR" },
              { label: "USD ($)", value: "USD" },
              { label: "EUR (€)", value: "EUR" },
            ]}
          />
        </div>

        <div>
          <Text strong>Expense Date</Text>
          <DatePicker
            className="w-full"
            value={expenseDate}
            onChange={(date) => {
              if (date) setExpenseDate(date);
            }}
          />
        </div>

        <div>
          <Text strong>Category</Text>
          <Select
            className="w-full"
            value={category}
            onChange={setCategory}
            options={categories}
          />
        </div>

        <Divider />

        <div>
          <Text strong>Who paid?</Text>
          <Select
            mode="multiple"
            className="mt-1 w-full"
            placeholder="Select payer(s)"
            value={payers.map((payer) => payer.memberKey)}
            onChange={handlePayerSelection}
            options={members.map((member) => ({
              label: getMemberName(member),
              value: getMemberKey(member),
            }))}
          />

          {payers.map((payer) => {
            const member = members.find(
              (item) => getMemberKey(item) === payer.memberKey
            );

            return (
              <div
                key={payer.memberKey}
                className="mt-3 flex items-center gap-3"
              >
                <Text className="flex-1">
                  {member ? getMemberName(member) : ""}
                </Text>

                <InputNumber
                  className="w-40"
                  min={0.01}
                  precision={2}
                  placeholder="Amount paid"
                  value={payer.amount}
                  onChange={(value) =>
                    handlePayerAmountChange(payer.memberKey, value)
                  }
                />
              </div>
            );
          })}
        </div>

        <Divider />

        <div>
          <Text strong>Split Type</Text>
          <Select
            className="mt-1 w-full"
            value={splitType}
            onChange={handleSplitTypeChange}
            options={splitTypes}
          />
        </div>

        {splitType === "equal" && (
          <Text type="secondary">
            The expense will be divided equally among all group members.
          </Text>
        )}

        {splitType !== "equal" && (
          <div>
            <Text strong>
              {splitType === "exact"
                ? "Amount owed by each member"
                : splitType === "percentage"
                  ? "Percentage for each member"
                  : "Shares for each member"}
            </Text>

            {splits.map((split) => {
              const member = members.find(
                (item) => getMemberKey(item) === split.memberKey
              );

              return (
                <div
                  key={split.memberKey}
                  className="mt-3 flex items-center gap-3"
                >
                  <Text className="flex-1">
                    {member ? getMemberName(member) : ""}
                  </Text>

                  <InputNumber
                    className="w-40"
                    min={0}
                    precision={splitType === "shares" ? 0 : 2}
                    placeholder={
                      splitType === "exact"
                        ? "Amount"
                        : splitType === "percentage"
                          ? "Percentage"
                          : "Shares"
                    }
                    suffix={
                      splitType === "percentage"
                        ? "%"
                        : splitType === "shares"
                          ? "shares"
                          : undefined
                    }
                    value={split.value}
                    onChange={(value) =>
                      handleSplitValueChange(split.memberKey, value)
                    }
                  />
                </div>
              );
            })}
          </div>
        )}

        <Divider />

        <div>
          <Text strong>Notes</Text>
          <Input.TextArea
            rows={2}
            placeholder="Optional notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>

        <div>
          <Text strong>Receipt URL</Text>
          <Input
            placeholder="https://example.com/receipt"
            value={receiptUrl}
            onChange={(e) => setReceiptUrl(e.target.value)}
          />
        </div>

        <Button
          type="primary"
          block
          loading={saving}
          onClick={handleSubmit}
        >
          Add Expense
        </Button>
      </div>
    </Modal>
  );
}
