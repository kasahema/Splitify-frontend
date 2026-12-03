import {Button, Dropdown, Avatar, Badge, message } from "antd";
import {
  UserOutlined,
  DownOutlined,
  LogoutOutlined,
  WalletOutlined,
  BellOutlined,
} from "@ant-design/icons";
import type { MenuProps } from "antd";
import { useNavigate } from "react-router-dom";
import { getUnreadNotificationCount } from "../services/notificationService";
import { useEffect, useState } from "react";

export default function Header(){

    const navigate = useNavigate();
    const user = JSON.parse(
        localStorage.getItem("user") || "null"
    );
    const [unreadCount, setUnreadCount] = useState(0);

    useEffect(() => {
    const fetchUnreadCount = async () => {
        try {
        const count = await getUnreadNotificationCount();
        setUnreadCount(count);
        } catch {
        message.error("Failed to fetch unread notifications");
        }
    };

    fetchUnreadCount();
    }, []);

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        localStorage.removeItem("tokenExpiry");

        navigate("/login");
    };

    const profileMenuItems: MenuProps["items"] = [
        {
        key: "profile",
        label: "View Profile",
        icon: <UserOutlined />,
        },
        {
        type: "divider",
        },
        {
        key: "logout",
        label: "Logout",
        icon: <LogoutOutlined />,
        danger: true,
        },
    ];

    const handleProfileMenuClick: MenuProps["onClick"] = ({ key }) => {
        if (key === "profile") {
        navigate("/profile");
        }

        if (key === "logout") {
        handleLogout();
        }
    };

    return <header className="border-b border-slate-200 bg-white">
        <div className="flex items-center justify-between px-15 py-4">

            <div className="flex gap-2">
                <WalletOutlined className="text-emerald-600 text-3xl" />
                <span className="text-3xl font-semibold text-black">
                Splitify
                </span>
            </div>

            <div className="flex items-center gap-5">

                <Badge count={unreadCount} size="small" overflowCount={99}>
                    <Button
                        type="text"
                        shape="circle"
                        icon={<BellOutlined className="text-xl" />}
                        onClick={() => navigate("/notifications")}
                    />
                </Badge>

                <Dropdown
                menu={{
                    items: profileMenuItems,
                    onClick: handleProfileMenuClick,
                }}
                trigger={["click"]}
                placement="bottomRight"
                >
                <Button type="text" className="flex items-center gap-2">
                    <Avatar
                    size="small"
                    icon={<UserOutlined />}
                    className="bg-blue-100 text-blue-600"
                    />

                    <span className="hidden font-medium text-slate-700 sm:inline">
                    {user?.name || "User"}
                    </span>

                    <DownOutlined className="text-xs text-slate-500" />
                </Button>
                </Dropdown>

            </div>
        </div>
    </header>
}