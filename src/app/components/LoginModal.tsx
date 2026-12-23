
"use client";

import { useState } from "react";
import { ArrowLeft, Phone, X } from "lucide-react";
import { useAuth } from "@/app/context/AuthContext";

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000/api";

export default function LoginModal({
  isOpen,
  onClose,
}: LoginModalProps) {
  const { login } = useAuth();

  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [otpStep, setOtpStep] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const sendOtp = async () => {
    if (!/^[6-9]\d{9}$/.test(phone)) {
      setError("Please enter a valid 10-digit Indian mobile number.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_BASE_URL}/auth/send-otp/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          phone_number: `+91${phone}`,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || data.phone_number?.[0] || "Unable to send OTP."
        );
      }

      setOtpStep(true);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  const verifyOtp = async () => {
    if (!/^\d{6}$/.test(otp)) {
      setError("Please enter a valid 6-digit OTP.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_BASE_URL}/auth/verify-otp/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          phone_number: `+91${phone}`,
          otp,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || data.otp?.[0] || "OTP verification failed."
        );
      }

     console.log("OTP verification response:", data);
console.log("Response token object:", data.tokens);

login(data);

console.log(
  "Saved access token:",
  localStorage.getItem("supermart_access")
);

console.log(
  "Saved refresh token:",
  localStorage.getItem("supermart_refresh")
);

closeModal();
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  const closeModal = () => {
    setPhone("");
    setOtp("");
    setOtpStep(false);
    setError("");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/50 px-4 backdrop-blur-sm mt-70">
      <div className="relative w-full max-w-md rounded-2xl bg-white p-7 shadow-2xl">

        <button
          onClick={closeModal}
          className="absolute right-5 top-5 text-gray-500"
          aria-label="Close login"
        >
          <X size={22} />
        </button>

        {!otpStep ? (
          <>
            <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-full bg-green-50">
              <Phone className="text-green-600" size={27} />
            </div>

            <h2 className="text-2xl font-bold text-gray-900">
              Login to SuperMart
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Enter your mobile number to continue shopping.
            </p>

            <label className="mt-6 block text-sm font-semibold">
              Mobile Number
            </label>

            <div className="mt-2 flex items-center rounded-xl border px-4 py-3 focus-within:border-green-600">
              <span className="border-r pr-3 font-semibold">+91</span>

              <input
                type="tel"
                maxLength={10}
                value={phone}
                disabled={loading}
                onChange={(e) =>
                  setPhone(e.target.value.replace(/\D/g, ""))
                }
                placeholder="Enter 10-digit number"
                className="ml-3 w-full outline-none"
              />
            </div>

            {error && (
              <p className="mt-3 text-sm text-red-600">{error}</p>
            )}

            <button
              onClick={sendOtp}
              disabled={loading}
              className="mt-5 w-full rounded-xl bg-green-600 py-3.5 font-semibold text-white hover:bg-green-700 disabled:opacity-60"
            >
              {loading ? "Sending OTP..." : "Continue"}
            </button>

            <p className="mt-4 text-center text-xs text-gray-400">
              By continuing, you agree to our Terms and Privacy Policy.
            </p>
          </>
        ) : (
          <>
            <button
              onClick={() => {
                setOtpStep(false);
                setOtp("");
                setError("");
              }}
              disabled={loading}
              className="mb-5 flex items-center gap-2 text-sm text-gray-500"
            >
              <ArrowLeft size={17} />
              Change number
            </button>

            <h2 className="text-2xl font-bold">
              Verify your number
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Enter the OTP sent to +91 {phone}.
            </p>

            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={otp}
              disabled={loading}
              onChange={(e) =>
                setOtp(e.target.value.replace(/\D/g, ""))
              }
              placeholder="Enter 6-digit OTP"
              className="mt-6 w-full rounded-xl border px-4 py-3 text-center text-xl tracking-[0.5em] outline-none focus:border-green-600"
            />

            {error && (
              <p className="mt-3 text-sm text-red-600">{error}</p>
            )}

            <button
              onClick={verifyOtp}
              disabled={loading || otp.length !== 6}
              className="mt-5 w-full rounded-xl bg-green-600 py-3.5 font-semibold text-white disabled:bg-gray-300"
            >
              {loading ? "Verifying..." : "Verify & Login"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
