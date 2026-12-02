import { useState } from "react";
import {
  Modal,
  Input,
  InputNumber,
  Select,
  DatePicker,
  Button,
  message,
  Typography,
} from "antd";
import dayjs from "dayjs";
import { isAxiosError } from "axios";

import {
  createSettlement,
  type SettlementFormParticipant,
  type PaymentMethod,
} from "../../services/settlementService";

import { rupeesToPaise } from "../../utils/currency";

const { Text } = Typography;

interface AddSettlementProps {
  participants: SettlementFormParticipant[];
  groupId?: string;
  friendId?: string;
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function AddSettlement({
  participants,
  groupId,
  friendId,
  open,
  onClose,
  onSuccess,
}: AddSettlementProps) {
  const [paidBy, setPaidBy] = useState<string>();
  const [paidTo, setPaidTo] = useState<string>();
  const [amount, setAmount] = useState<number | null>(null);
  const [currency, setCurrency] = useState("INR");
  const [settlementDate, setSettlementDate] = useState(dayjs());
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("upi");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const getParticipantKey = (participant: SettlementFormParticipant) => {
    return "userId" in participant
      ? `user:${participant.userId}`
      : `friend:${participant.friendId}`;
  };

  const getParticipantIds = (key: string) => {
    const [type, id] = key.split(":");

    return type === "user" ? { userId: id } : { friendId: id };
  };

  const resetForm = () => {
    setPaidBy(undefined);
    setPaidTo(undefined);
    setAmount(null);
    setCurrency("INR");
    setSettlementDate(dayjs());
    setPaymentMethod("upi");
    setNotes("");
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleSubmit = async () => {
    if (!paidBy || !paidTo) {
      message.error("Please select both payer and recipient");
      return;
    }

    if (paidBy === paidTo) {
      message.error("Payer and recipient cannot be the same");
      return;
    }

    if (!amount || amount <= 0) {
      message.error("Please enter a valid amount");
      return;
    }

    if (Boolean(groupId) === Boolean(friendId)) {
      message.error("Invalid settlement context");
      return;
    }

    const payer = getParticipantIds(paidBy);
    const recipient = getParticipantIds(paidTo);

    const settlementData = {
      ...("userId" in payer
        ? { paidByUserId: payer.userId }
        : { paidByFriendId: payer.friendId }),

      ...("userId" in recipient
        ? { paidToUserId: recipient.userId }
        : { paidToFriendId: recipient.friendId }),

      amount: String(
        currency === "INR" ? rupeesToPaise(amount) : Math.round(amount),
      ),
      currency,
      settlementDate: settlementDate.toISOString(),
      paymentMethod,
      notes: notes.trim() || null,
      ...(groupId ? { groupId } : { friendId }),
    };

    try {
      setSaving(true);

      await createSettlement(settlementData);

      message.success("Settlement recorded successfully");

      resetForm();
      onSuccess();
    } catch (error) {
      if (isAxiosError(error)) {
        message.error(
          error.response?.data?.message || "Failed to record settlement",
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
      title="Add Settlement"
      open={open}
      onCancel={handleClose}
      footer={null}
      destroyOnHidden
    >
      <div className="space-y-4">
        <div>
          <Text strong>Paid By</Text>
          <Select
            className="w-full"
            placeholder="Select payer"
            value={paidBy}
            onChange={setPaidBy}
            options={participants.map((participant) => ({
              label: participant.name,
              value: getParticipantKey(participant),
            }))}
          />
        </div>

        <div>
          <Text strong>Paid To</Text>
          <Select
            className="w-full"
            placeholder="Select recipient"
            value={paidTo}
            onChange={setPaidTo}
            options={participants.map((participant) => ({
              label: participant.name,
              value: getParticipantKey(participant),
              disabled: getParticipantKey(participant) === paidBy,
            }))}
          />
        </div>

        <div>
          <Text strong>Amount</Text>
          <InputNumber
            className="w-full"
            min={0.01}
            precision={2}
            placeholder="Enter amount"
            value={amount}
            onChange={setAmount}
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
              { label: "GBP (£)", value: "GBP" },
            ]}
          />
        </div>

        <div>
          <Text strong>Settlement Date</Text>
          <DatePicker
            className="w-full"
            value={settlementDate}
            onChange={(date) => {
              if (date) setSettlementDate(date);
            }}
            disabledDate={(date) => date.isAfter(dayjs(), "day")}
          />
        </div>

        <div>
          <Text strong>Payment Method</Text>
          <Select
            className="w-full"
            value={paymentMethod}
            onChange={setPaymentMethod}
            options={[
              { label: "Cash", value: "cash" },
              { label: "UPI", value: "upi" },
              { label: "Bank Transfer", value: "bank_transfer" },
              { label: "Card", value: "card" },
              { label: "Wallet", value: "wallet" },
              { label: "Other", value: "other" },
            ]}
          />
        </div>

        <div>
          <Text strong>Notes (Optional)</Text>
          <Input.TextArea
            rows={3}
            placeholder="Add settlement notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>

        <Button type="primary" block loading={saving} onClick={handleSubmit}>
          Record Settlement
        </Button>
      </div>
    </Modal>
  );
}
