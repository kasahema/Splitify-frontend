
import { useState } from "react";
import { Button, Input, Typography, message } from "antd";
import { Link } from "react-router-dom";
import {forgotPassword} from "../services/authService"
import { isAxiosError } from "axios";

const { Title, Text } = Typography;

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email.trim()) {
      message.error("Please enter your email address.");
      return;
    }

    try {
      
        await forgotPassword(email);
        message.success("reset link sent to your mail if you have already registered")

    } catch (error) {
        if (isAxiosError(error)) {
            message.error(
            error.response?.data?.message ||
            "Unable to send reset link. Please try again."
            );
        } else {
            message.error("Something went wrong. Please try again.");
        }
        }
    };

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-8">
      <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-8 shadow-sm">
        <Title level={3}>Forgot password?</Title>

        <Text type="secondary">
          Enter your email address and we'll send you a link to reset your password.
        </Text>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium">
              Email address
            </label>

            <Input
              size="large"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <Button
            type="primary"
            htmlType="submit"
            size="large"
            block
          >
            Send reset link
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
