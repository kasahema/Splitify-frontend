import {Button, Dropdown, Avatar } from "antd";
import {
  UserOutlined,
  DownOutlined,
  LogoutOutlined,
  WalletOutlined,
} from "@ant-design/icons";
import type { MenuProps } from "antd";
import { useNavigate } from "react-router-dom";

export default function Header(){

    const navigate = useNavigate();
    const user = JSON.parse(
        localStorage.getItem("user") || "null"
    );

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