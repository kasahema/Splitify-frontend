import { useState } from "react";
import { Button, Menu } from "antd";
import {
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  DashboardOutlined,
  TeamOutlined,
  UserOutlined,
  HistoryOutlined,
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import type { MenuProps } from "antd";

export default function Sidebar() {
  const navigate = useNavigate();

  const [selectedKey, setSelectedKey] = useState(window.location.pathname);

  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const menuItems: MenuProps["items"] = [
    {
      key: "/dashboard",
      icon: <DashboardOutlined />,
      label: "Dashboard",
    },
    {
      key: "/friends",
      icon: <UserOutlined />,
      label: "Friends",
    },
    {
      key: "/groups",
      icon: <TeamOutlined />,
      label: "Groups",
    },
    {
      key: "/activities",
      icon: <HistoryOutlined />,
      label: "Activities",
    },
  ];

  const handleMenuClick: MenuProps["onClick"] = ({ key }) => {
    setSelectedKey(key);
    navigate(key);
  };

  return (
    <aside
      className={`min-h-screen shrink-0 border-r border-slate-200 bg-white transition-all duration-300 ${
        isSidebarOpen ? "w-60" : "w-20"
      }`}
    >
      <div className="flex h-16 items-center justify-between border-b border-slate-200 px-4">
        {isSidebarOpen && (
          <span className="text-xl font-semibold text-slate-900">
            Splitify
          </span>
        )}

        <Button
          type="text"
          icon={
            isSidebarOpen ? (
              <MenuFoldOutlined />
            ) : (
              <MenuUnfoldOutlined />
            )
          }
          onClick={() =>
            setIsSidebarOpen((prev) => !prev)
          }
        />
      </div>

      <div className="px-2 py-6">
        <Menu
          mode="inline"
          selectedKeys={[selectedKey]}
          items={menuItems}
          onClick={handleMenuClick}
          className="border-none"
        />
      </div>
    </aside>
  );
}
