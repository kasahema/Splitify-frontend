/* eslint-disable react-hooks/set-state-in-effect */

import { useEffect, useState } from "react";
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
  updateSettlement,
  type Settlement,
  type PaymentMethod,
} from "../../services/settlementService";

import { rupeesToPaise } from "../../utils/currency";

const { Text } = Typography;

interface EditSettlementProps {
  settlement: Settlement;
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function EditSettlement({
  settlement,
  open,
  onClose,
  onSuccess,
}: EditSettlementProps) {
  const [amount, setAmount] = useState<number | null>(null);
  const [settlementDate, setSettlementDate] = useState(dayjs());
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("upi");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;

    setAmount(
      Number(settlement.amount) /
        (settlement.currency === "INR" ? 100 : 1)
    );

    setSettlementDate(dayjs(settlement.settlementDate));
    setPaymentMethod(settlement.paymentMethod);
    setNotes(settlement.notes || "");
  }, [open, settlement]);

  const handleSubmit = async () => {
    if (amount === null || !Number.isFinite(amount) || amount <= 0) {
      message.error("Please enter a valid amount");
      return;
    }

    if (!settlementDate || !settlementDate.isValid()) {
      message.error("Please select a valid settlement date");
      return;
    }

    const updatedData = {
      amount: String(
        settlement.currency === "INR"
          ? rupeesToPaise(amount)
          : Math.round(amount)
      ),
      settlementDate: settlementDate.toISOString(),
      paymentMethod,
      notes: notes.trim() || null,
    };

    try {
      setSaving(true);

      await updateSettlement(settlement.id, updatedData);

      message.success("Settlement updated successfully");

      onSuccess();
    } catch (error) {
      if (isAxiosError(error)) {
        message.error(
          error.response?.data?.message ||
            "Failed to update settlement"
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
      title="Edit Settlement"
      open={open}
      onCancel={onClose}
      footer={null}
      destroyOnHidden
    >
      <div className="space-y-4">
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

        <div className="flex justify-end gap-2">
          <Button onClick={onClose} disabled={saving}>
            Cancel
          </Button>

          <Button
            type="primary"
            loading={saving}
            onClick={handleSubmit}
          >
            Save Changes
          </Button>
        </div>
      </div>
    </Modal>
  );
}
