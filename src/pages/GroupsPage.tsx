import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Button,
  Card,
  Empty,
  Form,
  Input,
  Modal,
  Pagination,
  Select,
  Spin,
  Tag,
  Typography,
  message,
} from "antd";
import { PlusOutlined, TeamOutlined } from "@ant-design/icons";
import {
  getGroups,
  createGroup,
  type Group,
  type GroupFilters,
} from "../services/groupService";
import { isAxiosError } from "axios";

const { Title, Text } = Typography;

const categories = [
  { label: "Trip", value: "trip" },
  { label: "Home", value: "home" },
  { label: "Couple", value: "couple" },
  { label: "Family", value: "family" },
  { label: "Office", value: "office" },
  { label: "Event", value: "event" },
  { label: "Other", value: "other" },
];

export default function GroupsPage() {
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"active" | "archived">("active");
  const [category, setCategory] = useState<string | undefined>();
  const [sortBy, setSortBy] = useState<GroupFilters["sortBy"]>("createdAt");
  const [sortOrder, setSortOrder] =
    useState<GroupFilters["sortOrder"]>("DESC");

  const [page, setPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  const [form] = Form.useForm();

  const pageSize = 10;

  const navigate = useNavigate();

  const fetchGroups = async () => {
    try {
      setLoading(true);

      const response = await getGroups({
        page,
        limit: pageSize,
        search: search || undefined,
        status,
        category,
        sortBy,
        sortOrder,
      });

      setGroups(response.data.groups);
      setTotalItems(response.data.pagination.totalItems);
    } catch (error) {
        if(isAxiosError(error))
            message.error(
                error.response?.data?.message || "Failed to fetch groups"
            );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGroups();
  }, [page, search, status, category, sortBy, sortOrder]);

  const handleCreateGroup = async (values: {
    name: string;
    category: string;
    image?: string;
  }) => {
    try {
      setCreating(true);

      await createGroup({
        name: values.name,
        category: values.category,
        image: values.image || null,
      });

      message.success("Group created successfully");

      setIsModalOpen(false);
      form.resetFields();
      setPage(1);

      const response = await getGroups({
        page: 1,
        limit: pageSize,
        search,
        status: "active",
        category,
        sortBy,
        sortOrder,
      });

      setGroups(response.data.groups);
      setTotalItems(response.data.pagination.totalItems);
    } catch (error) {

    if(isAxiosError(error))
      message.error(
        error.response?.data?.message || "Failed to create group"
      );
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Title level={3} className="mb-1!">
            Groups
          </Title>
          <Text type="secondary">
            Manage your shared expenses with groups.
          </Text>
        </div>

        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => setIsModalOpen(true)}
        >
          Create Group
        </Button>
      </div>

      <Card>
        <div className="flex flex-wrap gap-3">
          <Input.Search
            placeholder="Search groups"
            allowClear
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            className="w-full"
          />

          <Select
            value={status}
            onChange={(value) => {
              setStatus(value);
              setPage(1);
            }}
            options={[
              { label: "Active Groups", value: "active" },
              { label: "Archived Groups", value: "archived" },
            ]}
            className="w-full sm:w-40"
          />

          <Select
            placeholder="All categories"
            allowClear
            value={category}
            onChange={(value) => {
              setCategory(value);
              setPage(1);
            }}
            options={categories}
            className="w-full sm:w-44"
          />

          <Select
            value={sortBy}
            onChange={setSortBy}
            options={[
              { label: "Recently created", value: "createdAt" },
              { label: "Name", value: "name" },
              { label: "Category", value: "category" },
            ]}
            className="w-full sm:w-44"
          />

          <Select
            value={sortOrder}
            onChange={setSortOrder}
            options={[
              { label: "Descending", value: "DESC" },
              { label: "Ascending", value: "ASC" },
            ]}
            className="w-full sm:w-36"
          />
        </div>
      </Card>

      <Spin spinning={loading}>
        {groups.length === 0 && !loading ? (
          <Card>
            <Empty
              description={
                search
                  ? "No groups found matching your search"
                  : "No groups found"
              }
            >
            </Empty>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {groups.map((group) => (
              <Card
               key={group.id}
               hoverable
               onClick={() => navigate(`/groups/${group.id}`)}
              >
                <div className="flex items-start gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-slate-100">
                    {group.image ? (
                      <img
                        src={group.image}
                        alt={group.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <TeamOutlined className="text-xl text-slate-500" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <Title level={5} className="mb-1!">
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
              </Card>
            ))}
          </div>
        )}
      </Spin>

      {totalItems > pageSize && (
        <div className="flex justify-end">
          <Pagination
            current={page}
            pageSize={pageSize}
            total={totalItems}
            onChange={setPage}
            showSizeChanger={false}
          />
        </div>
      )}

      <Modal
        title="Create Group"
        open={isModalOpen}
        onCancel={() => {
          setIsModalOpen(false);
          form.resetFields();
        }}
        footer={null}
        destroyOnHidden
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleCreateGroup}
        >
          <Form.Item
            label="Group Name"
            name="name"
            rules={[
              { required: true, message: "Please enter a group name" },
              { min: 2, message: "Name must contain at least 2 characters" },
            ]}
          >
            <Input placeholder="e.g. Goa Trip 2026" />
          </Form.Item>

          <Form.Item
            label="Category"
            name="category"
            rules={[
              { required: true, message: "Please select a category" },
            ]}
          >
            <Select
              placeholder="Select group category"
              options={categories}
            />
          </Form.Item>

          <Form.Item
            label="Group Image URL (Optional)"
            name="image"
            rules={[
              { type: "url", message: "Please enter a valid image URL" },
            ]}
          >
            <Input placeholder="https://example.com/image.jpg" />
          </Form.Item>

          <div className="flex justify-end gap-2">
            <Button onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>

            <Button type="primary" htmlType="submit" loading={creating}>
              Create Group
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
}
