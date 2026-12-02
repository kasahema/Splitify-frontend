
import { useState } from "react";
import {
  Modal,
  Input,
  Button,
  message,
} from "antd";
import { isAxiosError } from "axios";

import { addGroupMember } from "../../services/groupService";

interface AddGroupMemberProps {
  groupId: string;
  open: boolean;
  onClose: () => void;
  onSuccess: () => Promise<void>;
}

export default function AddGroupMember({
  groupId,
  open,
  onClose,
  onSuccess,
}: AddGroupMemberProps) {
  const [memberEmail, setMemberEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!memberEmail.trim()) return;

    try {
      setLoading(true);

      await addGroupMember(groupId, {
        email: memberEmail,
      });

      message.success("Member added successfully");

      await onSuccess();

      setMemberEmail("");
      onClose();
    } catch (error) {
      if (isAxiosError(error)) {
        message.error(
          error.response?.data?.message || "Failed to add member"
        );
      } else {
        message.error("Something went wrong");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setMemberEmail("");
    onClose();
  };

  return (
    <Modal
      title="Add Member"
      open={open}
      onCancel={handleClose}
      footer={null}
    >
      <div className="space-y-4">
        <Input
          placeholder="Enter email address"
          value={memberEmail}
          onChange={(e) => setMemberEmail(e.target.value)}
        />

        <Button
          type="primary"
          block
          loading={loading}
          disabled={!memberEmail.trim()}
          onClick={handleSubmit}
        >
          Add Member
        </Button>
      </div>
    </Modal>
  );
}
