
import { useState } from "react";
import { Button, Input, message, Typography } from "antd";
import { Link, useNavigate } from "react-router-dom";
import { registerUser } from "../services/authService";
import { isAxiosError } from "axios";

const { Title, Text } = Typography;

export default function SignupPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNo, setphoneNo] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const handleSignup = async () => {
    setError("");

    if (!name.trim() || !email.trim() || !phoneNo.trim() || !password || !confirmPassword) {
      setError("Please fill in all fields.");
      return;
    }

    if (password.length < 8) {
      setError("Password must be atleast 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords doesn't match.");
      return;
    }

    try{
        await registerUser({
            name,
            phoneNumber:phoneNo,
            email,
            password
        });

        message.success("account created");

        navigate("/login");

    }catch (error) {
      if (isAxiosError(error)) {
        const backendMessage = error.response?.data?.message;

        setError(
          typeof backendMessage === "string"
            ? backendMessage
            : "Unable to create your account. Please try again."
        );
      } else {
        setError("Something went wrong. Please try again.");
      }
    }

  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-8">
      <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-8 shadow-sm">
        <div className="mb-8 flex items-center">
          <span className="text-xl font-semibold text-slate-900">
            Splitify
          </span>
        </div>

        <Title level={3} className="mb-1">
          Create your account
        </Title>

        <Text type="secondary">
          Sign up to start managing shared expenses.
        </Text>

        <form
          className="mt-8 space-y-5"
          onSubmit={(e) => {
            e.preventDefault();
            handleSignup();
          }}
        >
          <div>
            <label className="mb-2 block text-sm font-medium">
              Full name
            </label>
            <Input
              size="large"
              placeholder="Enter your full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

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
              Phone number
            </label>
            <Input
              size="large"
              placeholder="Enter your Phone Number"
              value={phoneNo}
              onChange={(e) => setphoneNo(e.target.value)}
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Password
            </label>
            <Input.Password
              size="large"
              placeholder="Create a password"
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
              placeholder="Re-enter your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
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
            Create account
          </Button>
        </form>

        <div className="mt-6 text-center text-sm text-slate-600">
          Already have an account?{" "}
          <Link to="/login" className="font-medium text-blue-600">
            Log in
          </Link>
        </div>
      </div>
    </main>
  );
}
