
import { useState } from "react";
import { Button, Input, message, Typography } from "antd";
import { Link } from "react-router-dom";
import { loginUser } from "../services/authService";
import { isAxiosError } from "axios";
import { useNavigate } from "react-router-dom";

const { Title, Text } = Typography;


export default function LoginPage() {

  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      return;
    }

    try{
        const res = await loginUser({
            email,
            password
        });

        const expiresAt = Date.now() + 60 * 60 * 1000; 

        localStorage.setItem("token", res.token);
        localStorage.setItem("user", JSON.stringify(res.user));
        localStorage.setItem("tokenExpiry", expiresAt.toString());

        message.success("login successful");

        navigate("/dashboard");
    }catch (error) {
        if (isAxiosError(error)) {
            const backendMessage = error.response?.data?.message;

            setError(
            typeof backendMessage === "string"
                ? backendMessage
                : "Unable to login. Please try again."
            );
        } else {
            setError("Something went wrong. Please try again.");
        }
    }

  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-8">
      <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-8 shadow-sm">
        <div className="mb-8 flex items-center gap-2">
          <span className="text-xl font-semibold text-slate-900">
            Splitify
          </span>
        </div>

        <Title level={3} className="mb-1">
          Welcome back
        </Title>

        <Text type="secondary">
          Log in to manage your shared expenses.
        </Text>

        <form
          className="mt-8 space-y-5"
          onSubmit={(e) => {
            e.preventDefault();
            handleLogin();
          }}
        >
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

          <div>
            <label className="mb-2 block text-sm font-medium">
              Password
            </label>

            <Input.Password
              size="large"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <div className="flex justify-end">
            <Link
              to="/forgot-password"
              className="text-sm text-blue-600 hover:text-blue-700"
            >
              Forgot password?
            </Link>
          </div>

          {error && (
            <Text type="danger">{error}</Text>
          )}

          <Button
            type="primary"
            htmlType="submit"
            size="large"
            block
          >
            Log in
          </Button>
        </form>

        <div className="mt-6 text-center text-sm text-slate-600">
          Don't have an account?{" "}
          <Link to="/signup" className="font-medium text-blue-600">
            Sign up
          </Link>
        </div>
      </div>
    </main>
  );
}
