import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Avatar,
  Button,
  Card,
  Empty,
  Spin,
  Tag,
  Typography,
  message,
  Popconfirm,
} from "antd";
import {ArrowLeftOutlined,TeamOutlined,UserOutlined,DeleteOutlined} from "@ant-design/icons";

import {
  getGroupById,
  removeGroupMember,
  archiveGroup,
  type GroupDetails,
  type GroupMember,
} from "../services/groupService";
import { isAxiosError } from "axios";
import GroupBalances from "../components/groups/GroupBalance";
import GroupExpenseHistory from "../components/groups/GroupExpenseHistory";
import GroupSettlementHistory from "../components/groups/GroupSettlementHistory";
import AddGroupExpense from "../components/groups/AddGroupExpense";
import AddSettlement from "../components/Settlements/AddSettlement";
import type { SettlementFormParticipant } from "../services/settlementService";
import EditGroup from "../components/groups/EditGroup";
import AddGroupMember from "../components/groups/AddGroupMember";

const { Title, Text } = Typography;

export default function GroupDetailsPage() {
  const { groupId } = useParams();
  const navigate = useNavigate();

  const [group, setGroup] = useState<GroupDetails | null>(null);
  const [loading, setLoading] = useState(true);

  const [isAddExpenseModalOpen, setIsAddExpenseModalOpen] = useState(false);
  const [expenseRefreshKey, setExpenseRefreshKey] = useState(0);

  const [isAddSettlementModalOpen, setIsAddSettlementModalOpen] = useState(false);
  const [settlementRefreshKey, setSettlementRefreshKey] = useState(0);
  
  const [isAddMemberModalOpen, setIsAddMemberModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  useEffect(() => {
    const fetchGroup = async () => {
      if (!groupId) return;

      try {
        setLoading(true);
        const response = await getGroupById(groupId);
        setGroup(response);
      } catch (error) {
        if (isAxiosError(error))
          message.error(
            error.response?.data?.message || "Failed to fetch group details",
          );
      } finally {
        setLoading(false);
      }
    };

    fetchGroup();
  }, [groupId]);

  const refreshGroup = async () => {
    if (!groupId) return;

    const updatedGroup = await getGroupById(groupId);
    setGroup(updatedGroup);
  };

  const handleRemoveMember = async (membershipId: string) => {
    if (!groupId) return;

    try {
      await removeGroupMember(groupId, membershipId);

      message.success("Member removed successfully");

      const updatedGroup = await getGroupById(groupId);
      setGroup(updatedGroup);
    } catch (error) {
      if (isAxiosError(error)) {
        message.error(
          error.response?.data?.message || "Failed to remove member",
        );
      } else {
        message.error("Something went wrong");
      }
    }
  };

  const handleArchiveGroup = async () => {
    if (!groupId) return;

    try {
      await archiveGroup(groupId);

      message.success("Group archived successfully");

      navigate("/groups");
    } catch (error) {
      if (isAxiosError(error)) {
        message.error(
          error.response?.data?.message || "Failed to archive group",
        );
      } else {
        message.error("Something went wrong");
      }
    }
  };

  const getMemberName = (member: GroupMember) => {
    return member.user?.name || member.friend?.name || "Unknown member";
  };

  const getMemberEmail = (member: GroupMember) => {
    return member.user?.email || member.friend?.email || "";
  };

  const getMemberPhoto = (member: GroupMember) => {
    return member.user?.profilePhoto || undefined;
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Spin size="large" />
      </div>
    );
  }

  if (!group) {
    return (
      <Empty description="Group not found">
        <Button onClick={() => navigate("/groups")}>Back to Groups</Button>
      </Empty>
    );
  }

  const settlementParticipants: SettlementFormParticipant[] = group.members.map(
    (member) => ({
      ...(member.userId
        ? { userId: member.userId }
        : { friendId: member.friendId! }),
      name: getMemberName(member),
    }),
  );

  return (
    <div className="space-y-6">
      <Button
        type="text"
        icon={<ArrowLeftOutlined />}
        onClick={() => navigate("/groups")}
      >
        Back to Groups
      </Button>

      <Card>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <Avatar
              shape="square"
              size={64}
              src={group.image || undefined}
              icon={<TeamOutlined />}
            />

            <div>
              <Title level={3} className="mb-1!">
                {group.name}
              </Title>

              <div className="flex flex-wrap gap-2">
                <Tag>{group.category}</Tag>

                <Tag color={group.status === "active" ? "success" : "default"}>
                  {group.status}
                </Tag>
              </div>

              <Text type="secondary" className="text-xs">
                Created on{" "}
                {new Date(group.createdAt).toLocaleDateString("en-IN")}
              </Text>
            </div>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={() => setIsEditModalOpen(true)}
              disabled={group.status !== "active"}
            >
              Edit Group
            </Button>

            <Popconfirm
              title="Archive this group?"
              description="You won't be able to use this group as an active group anymore."
              okText="Archive"
              cancelText="Cancel"
              okButtonProps={{ danger: true }}
              onConfirm={handleArchiveGroup}
            >
              <Button danger disabled={group.status !== "active"}>
                Archive Group
              </Button>
            </Popconfirm>

            <Button
              type="primary"
              disabled={group.status !== "active"}
              onClick={() => setIsAddExpenseModalOpen(true)}
            >
              Add Expense
            </Button>

            <Button
              disabled={group.status !== "active"}
              onClick={() => setIsAddSettlementModalOpen(true)}
            >
              Add Settlement
            </Button>
          </div>
        </div>
      </Card>

      <Card
        title={
          <div className="flex items-center gap-2">
            <TeamOutlined />
            <span>Members ({group.members.length})</span>
            <Button
              type="primary"
              disabled={group.status==="archived"}
              onClick={() => setIsAddMemberModalOpen(true)}
            >
              Add Member
            </Button>
          </div>
        }
      >
        {group.members.length === 0 ? (
          <Empty description="No members in this group" />
        ) : (
          <div className="divide-y divide-slate-100">
            {group.members.map((member) => (
              <div
                key={member.membershipId}
                className="flex items-center justify-between gap-3 py-4"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <Avatar
                    size={44}
                    src={getMemberPhoto(member)}
                    icon={<UserOutlined />}
                  />

                  <div className="min-w-0">
                    <Text strong className="block">
                      {getMemberName(member)}
                    </Text>

                    <Text type="secondary" className="text-xs">
                      {getMemberEmail(member)}
                    </Text>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Tag
                    color={member.type === "registered" ? "blue" : "default"}
                  >
                    {member.type === "registered"
                      ? "Registered"
                      : "Not Registered"}
                  </Tag>

                  <Popconfirm
                    title="Remove this member?"
                    description="Are you sure you want to remove this member from the group?"
                    okText="Remove"
                    cancelText="Cancel"
                    onConfirm={() => handleRemoveMember(member.membershipId)}
                  >
                    <Button type="text" danger icon={<DeleteOutlined />} />
                  </Popconfirm>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <GroupBalances key={`balances-${expenseRefreshKey}`} groupId={groupId!} />
      <GroupExpenseHistory
        key={`expenses-${expenseRefreshKey}`}
        groupId={groupId!}
      />
      <GroupSettlementHistory
        key={`settlements-${settlementRefreshKey}`}
        groupId={groupId!}
      />

      <EditGroup
        groupId={groupId!}
        group={group}
        open={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        onSuccess={refreshGroup}
      />

      <AddGroupMember
        groupId={groupId!}
        open={isAddMemberModalOpen}
        onClose={() => setIsAddMemberModalOpen(false)}
        onSuccess={refreshGroup}
      />
      
      <AddGroupExpense
        groupId={groupId!}
        members={group.members}
        open={isAddExpenseModalOpen}
        onClose={() => setIsAddExpenseModalOpen(false)}
        onSuccess={() => {
          setIsAddExpenseModalOpen(false);
          setExpenseRefreshKey((current) => current + 1);
        }}
      />

      <AddSettlement
        participants={settlementParticipants}
        groupId={groupId!}
        open={isAddSettlementModalOpen}
        onClose={() => setIsAddSettlementModalOpen(false)}
        onSuccess={() => {
          setIsAddSettlementModalOpen(false);
          setSettlementRefreshKey((current) => current + 1);
          setExpenseRefreshKey((current) => current + 1);
        }}
      />
    </div>
  );
}
