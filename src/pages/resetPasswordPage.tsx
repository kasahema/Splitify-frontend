
import { useState } from "react";
import { Button, Input, Typography, message } from "antd";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { isAxiosError } from "axios";
import { resetPassword } from "../services/authService";

const { Title, Text } = Typography;

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!token) {
      message.error("Invalid password reset link.");
      return;
    }

    if (password.length < 8) {
      message.error("Password must be at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      message.error("Passwords doesn't match.");
      return;
    }

    try {

      await resetPassword(token, password);

      message.success("Password reset successful!");

      navigate("/login");

    } catch (error) {
      if (isAxiosError(error)) {
        message.error(
          error.response?.data?.message ||
          "Unable to reset password. Please try again."
        );
      } else {
        message.error("Something went wrong. Please try again.");
      }
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-8">
      <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-8 shadow-sm">
        <Title level={3}>Reset your password</Title>

        <Text type="secondary">
          Enter your new password below.
        </Text>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium">
              New password
            </label>

            <Input.Password
              size="large"
              placeholder="Enter new password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Confirm password
            </label>

            <Input.Password
              size="large"
              placeholder="Confirm new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>

          <Button
            type="primary"
            htmlType="submit"
            size="large"
            block
          >
            Reset password
          </Button>
        </form>

        <div className="mt-6 text-center text-sm">
          <Link to="/login" className="text-blue-600">
            Back to login
          </Link>
        </div>
      </div>
    </main>
  );
}
