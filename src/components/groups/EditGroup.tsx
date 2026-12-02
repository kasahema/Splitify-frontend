/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useState } from "react";
import { Modal,Input,Select,Button,Typography,message} from "antd";
import { isAxiosError } from "axios";

import {
  updateGroup,
  type GroupDetails,
} from "../../services/groupService";

const { Text } = Typography;

interface EditGroupProps {
  groupId: string;
  group: GroupDetails;
  open: boolean;
  onClose: () => void;
  onSuccess: () => Promise<void>;
}

export default function EditGroup({
  groupId,
  group,
  open,
  onClose,
  onSuccess,
}: EditGroupProps) {
  const [groupName, setGroupName] = useState("");
  const [groupImage, setGroupImage] = useState("");
  const [groupCategory, setGroupCategory] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      setGroupName(group.name);
      setGroupImage(group.image || "");
      setGroupCategory(group.category);
    }
  }, [open, group]);

  const handleSubmit = async () => {
    if (!groupName.trim() || !groupCategory) return;

    try {
      setLoading(true);

      await updateGroup(groupId, {
        name: groupName.trim(),
        image: groupImage.trim() || null,
        category: groupCategory,
      });

      message.success("Group updated successfully");

      await onSuccess();
      onClose();
    } catch (error) {
      if (isAxiosError(error)) {
        message.error(
          error.response?.data?.message || "Failed to update group"
        );
      } else {
        message.error("Something went wrong");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title="Edit Group"
      open={open}
      onCancel={onClose}
      footer={null}
    >
      <div className="space-y-4">
        <div>
          <Text strong>Group Name</Text>
          <Input
            placeholder="Enter group name"
            value={groupName}
            onChange={(e) => setGroupName(e.target.value)}
          />
        </div>

        <div>
          <Text strong>Group Image URL</Text>
          <Input
            placeholder="Enter image URL"
            value={groupImage}
            onChange={(e) => setGroupImage(e.target.value)}
          />
        </div>

        <div>
          <Text strong>Category</Text>
          <Select
            className="w-full"
            placeholder="Select category"
            value={groupCategory || undefined}
            onChange={setGroupCategory}
            options={[
              { label: "Trip", value: "trip" },
              { label: "Home", value: "home" },
              { label: "Couple", value: "couple" },
              { label: "Family", value: "family" },
              { label: "Office", value: "office" },
            ]}
          />
        </div>

        <Button
          type="primary"
          block
          loading={loading}
          disabled={!groupName.trim() || !groupCategory}
          onClick={handleSubmit}
        >
          Save Changes
        </Button>
      </div>
    </Modal>
  );
}
