/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useState } from "react";
import {
  Avatar,
  Card,
  Input,
  Button,
  Select,
  Typography,
  Spin,
  message,
  Tag,
} from "antd";
import {
  UserOutlined,
  MailOutlined,
  PhoneOutlined,
  CameraOutlined,
  EditOutlined,
  SaveOutlined,
} from "@ant-design/icons";
import { isAxiosError } from "axios";
import { useNavigate } from "react-router-dom";
import {
  getProfile,
  updateProfile,
  deleteAccount
} from "../services/authService";

interface UpdateProfileData{
  name: string;
  phoneNumber: string;
  profilePhoto: string | null;
  defaultCurrency: string;
}

interface UserProfile {
  id: string;
  name: string;
  email: string;
  phoneNumber: string;
  profilePhoto: string | null;
  defaultCurrency: string;
  status: string;
}

const { Title, Text } = Typography;

export default function ProfilePage() {
  const [profile, setProfile] = useState<UserProfile |null>(null);

  const [formData, setFormData] = useState<UpdateProfileData>({
    name: "",
    phoneNumber: "",
    profilePhoto: null,
    defaultCurrency: "INR",
  });
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getProfile();

      setProfile(response.user);

      setFormData({
        name: response.user.name,
        phoneNumber: response.user.phoneNumber,
        profilePhoto: response.user.profilePhoto,
        defaultCurrency: response.user.defaultCurrency,
      });
    } catch (error) {
      if (isAxiosError(error)) {
        setError(
          error.response?.data?.message ||
            "Unable to load profile. Please try again"
        );
      } else {
        setError("Something went wrong");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleChange = (
    field: keyof UpdateProfileData,
    value: string
  ) => {
    setFormData((prev) => ({
      ...prev,
      [field]: field === "profilePhoto" ? value || null : value,
    }));
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setError("");

      await updateProfile(formData);

      message.success("Profile updated successfully!");

      setEditing(false);

      await fetchProfile();
    } catch (error) {
      if (isAxiosError(error)) {
        setError(
          error.response?.data?.message ||
            "Unable to update profile. Please try again"
        );
      } else {
        setError("Something went wrong.");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    if (!profile) return;

    setFormData({
      name: profile.name,
      phoneNumber: profile.phoneNumber,
      profilePhoto: profile.profilePhoto,
      defaultCurrency: profile.defaultCurrency,
    });

    setEditing(false);
    setError("");
  };

  const handleDelete =async () =>{
    try{
      await deleteAccount();
      message.success("Account deleted");
      setTimeout(() => navigate("/login"),1000)
    }catch{
      message.error("Fail to delete account");
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Spin size="large" />
      </div>
    );
  }

  if(error){
    return <div>{error}</div>
  }

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-6">
        <Title level={3}>My Profile</Title>
        <Text type="secondary">
          View and manage your personal information.
        </Text>
      </div>

      <Card className="mb-6">
        <div className="flex flex-col items-center gap-4 sm:flex-row">
          <Avatar
            size={90}
            src={profile?.profilePhoto || undefined}
            icon={<UserOutlined />}
          />

          <div className="flex-1 text-center sm:text-left">
            <Title level={4} className="mb-1!">
              {profile?.name}
            </Title>

            <Text type="secondary">
              {profile?.email}
            </Text>

            <div className="mt-2">
              <Tag color={profile?.status === "active" ? "success" : "default"}>
                {profile?.status}
              </Tag>
            </div>
          </div>

          {!editing && (
            <Button
              icon={<EditOutlined />}
              onClick={() => setEditing(true)}
            >
              Edit Profile
            </Button>
          )}
          <Button danger onClick={handleDelete}>Delete Account</Button>
        </div>
      </Card>

      <Card title="Personal Information">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

          <div>
            <Text strong>Full Name</Text>
            <Input
              prefix={<UserOutlined />}
              className="mt-2"
              value={formData.name}
              disabled={!editing}
              onChange={(e) =>
                handleChange("name", e.target.value)
              }
            />
          </div>

          <div>
            <Text strong>Email Address</Text>
            <Input
              prefix={<MailOutlined />}
              className="mt-2"
              value={profile?.email}
              disabled
            />
          </div>

          <div>
            <Text strong>Phone Number</Text>
            <Input
              prefix={<PhoneOutlined />}
              className="mt-2"
              value={formData.phoneNumber}
              disabled={!editing}
              onChange={(e) =>
                handleChange("phoneNumber", e.target.value)
              }
            />
          </div>

          <div>
            <Text strong>Default Currency</Text>
            <Select
              className="mt-2 w-full"
              value={formData.defaultCurrency}
              disabled={!editing}
              onChange={(value) =>
                handleChange("defaultCurrency", value)
              }
              options={[
                { label: "Indian Rupee (INR)", value: "INR" },
                { label: "USD", value: "USD" },
                { label: "EUR", value: "EUR" },
              ]}
            />
          </div>

          <div className="sm:col-span-2">
            <Text strong>Profile Photo URL</Text>
            <Input
              prefix={<CameraOutlined />}
              className="mt-2"
              placeholder="Enter image URL"
              value={formData.profilePhoto || ""}
              disabled={!editing}
              onChange={(e) =>
                handleChange("profilePhoto", e.target.value)
              }
            />
          </div>

        </div>

        {editing && (
          <div className="mt-6 flex justify-end gap-3">
            <Button onClick={handleCancel}>
              Cancel
            </Button>

            <Button
              type="primary"
              icon={<SaveOutlined />}
              loading={saving}
              onClick={handleSave}
            >
              Save Changes
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
}
