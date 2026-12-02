import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Avatar,
  Button,
  Card,
  Empty,
  Input,
  Modal,
  Form,
  message,
  Pagination,
  Spin,
  Tag,
  Typography,
} from "antd";
import {
  UserAddOutlined,
  SearchOutlined,
  UserOutlined,
  MailOutlined,
  PhoneOutlined,
} from "@ant-design/icons";

import { getFriends, addFriend } from "../services/friendService";
import { isAxiosError } from "axios";

import type {
  Friend,
  FriendsResponse,
  AddFriendInput,
} from "../services/friendService";

const { Title, Text } = Typography;

export default function FriendsPage() {
  const [friends, setFriends] = useState<Friend[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [addingFriend, setAddingFriend] = useState(false);

  const [form] = Form.useForm();

  const navigate = useNavigate();

  const pageSize = 10;

  const fetchFriends = async (page = currentPage, searchValue = search) => {
    try {
      setLoading(true);

      const response: FriendsResponse = await getFriends(
        page,
        pageSize,
        searchValue,
      );

      setFriends(response.data);
      setTotalItems(response.pagination.totalItems);
    } catch (error) {
      if (isAxiosError(error)) {
            const backendMessage = error.response?.data?.message;

            message.error(
            typeof backendMessage === "string"
                ? backendMessage
                : "Unable to fetch friends. Please try again."
            );
        } else {
            message.error("Something went wrong. Please try again");
        }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFriends(currentPage, search);
  }, [currentPage, search]);

  const handleAddFriend = async (values: AddFriendInput) => {
    try {
      setAddingFriend(true);

      await addFriend(values);

      message.success("Friend added successfully");

      form.resetFields();
      setModalOpen(false);

      if (currentPage !== 1) {
        setCurrentPage(1);
      } else {
        fetchFriends(1, search);
      }
    } catch (error) {
      if(isAxiosError(error))
        message.error(error.response?.data?.message || "Failed to add friend");
    } finally {
      setAddingFriend(false);
    }
  };

  const handleSearch = (value: string) => {
    setCurrentPage(1);
    setSearch(value);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Title level={3} className="mb-1!">
            Friends
          </Title>

          <Text type="secondary">Manage your friends and shared expenses.</Text>
        </div>

        <Button
          type="primary"
          icon={<UserAddOutlined />}
          onClick={() => setModalOpen(true)}
        >
          Add Friend
        </Button>
      </div>

      <Card>
        <Input
          placeholder="Search friends by name, email or phone..."
          prefix={<SearchOutlined />}
          allowClear
          value={search}
          onChange={(e) => handleSearch(e.target.value)}
          className="max-w-md"
        />
      </Card>

      <Card title={`Your Friends (${totalItems})`} className="min-h-60">
        <Spin spinning={loading}>
          {friends.length === 0 && !loading ? (
            <Empty
              description={
                search
                  ? "No friends found"
                  : "You haven't added any friends yet"
              }
            >
              {!search && (
                <Button type="primary" onClick={() => setModalOpen(true)}>
                  Add Your First Friend
                </Button>
              )}
            </Empty>
          ) : (
            <div className="divide-y divide-slate-100">
              {friends.map((friend) => (
                <div
                  key={friend.id}
                  className="flex flex-wrap items-center justify-between gap-4 py-4"
                  onClick={() => {
                    const id = friend.id
                    navigate(`/friends/${id}`)
                }
                }
                >
                  <div className="flex items-center gap-4">
                    <Avatar
                      size={48}
                      icon={<UserOutlined />}
                      className="bg-blue-100 text-blue-600"
                    />

                    <div>
                      <Text strong className="block">
                        {friend.name}
                      </Text>

                      <div className="mt-1 flex flex-wrap gap-3">
                        {friend.email && (
                          <Text type="secondary" className="text-xs">
                            <MailOutlined /> {friend.email}
                          </Text>
                        )}

                        {friend.phoneNumber && (
                          <Text type="secondary" className="text-xs">
                            <PhoneOutlined /> {friend.phoneNumber}
                          </Text>
                        )}
                      </div>
                    </div>
                  </div>

                  <Tag color={friend.friendUserId ? "green" : "blue"}>
                    {friend.friendUserId ? "On Splitify" : "Not registered"}
                  </Tag>
                </div>
              ))}
            </div>
          )}
        </Spin>

        {totalItems > pageSize && (
          <div className="mt-6 flex justify-end">
            <Pagination
              current={currentPage}
              pageSize={pageSize}
              total={totalItems}
              onChange={(page) => setCurrentPage(page)}
              showSizeChanger={false}
            />
          </div>
        )}
      </Card>

      <Modal
        title="Add Friend"
        open={modalOpen}
        onCancel={() => {
          setModalOpen(false);
          form.resetFields();
        }}
        footer={null}
        destroyOnHidden
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleAddFriend}
          className="mt-5"
        >
          <Form.Item
            label="Name"
            name="name"
            rules={[
              { required: true, message: "Please enter friend's name" },
              { whitespace: true, message: "Name cannot be empty" },
            ]}
          >
            <Input placeholder="Enter friend's name" />
          </Form.Item>

          <Form.Item
            label="Email"
            name="email"
            rules={[{ type: "email", message: "Enter a valid email address" }]}
          >
            <Input placeholder="Enter email address" />
          </Form.Item>

          <Form.Item label="Phone Number" name="phoneNumber">
            <Input placeholder="Enter phone number" />
          </Form.Item>

          <Text type="secondary" className="block mb-4 text-xs">
            You can add a friend using their name, email or phone number
          </Text>

          <div className="flex justify-end gap-2">
            <Button
              onClick={() => {
                setModalOpen(false);
                form.resetFields();
              }}
            >
              cancel
            </Button>

            <Button type="primary" htmlType="submit" loading={addingFriend}>
              Add Friend
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
}
