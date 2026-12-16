"use client";

import React, { useState } from "react";
import { Eye, EyeOff, Mail, ArrowRight } from "lucide-react";
import Link from "next/link";
import toast from "react-hot-toast";
import { useRouter, useSearchParams } from "next/navigation";
import { SocialAuthButtons } from "./social-auth-buttons";
import { signIn } from "@/lib/auth-client";

export default function SignInForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [touched, setTouched] = useState({ email: false, password: false });

  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/";

  // Validations
  const isValidEmail = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(email);
  const isValidPassword = password.length > 0;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setTouched({ email: true, password: true });

    if (!isValidEmail || !isValidPassword) {
      return;
    }

    setIsLoading(true);
    try {
      const { error } = await signIn.email({
        email: email.trim(),
        password,
        callbackURL: callbackUrl,
      });

      if (error) {
        toast.error(error.message || "Invalid email or password");
        return;
      }

      toast.success("Welcome back to Trimly!");
      router.push(callbackUrl);
      router.refresh();
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-[460px] rounded-3xl border border-neutral-200/80 bg-white/95 p-6 shadow-[0_20px_50px_-15px_rgba(0,0,0,0.07)] backdrop-blur-md sm:p-9">
      {/* Header Section */}
      <div className="mb-6 text-center">
        <h1 className="text-2xl font-bold tracking-tight text-neutral-950 sm:text-[26px]">
          Welcome back
        </h1>
        <p className="mt-1.5 text-sm text-neutral-600">
          Log in to manage your bookings and selfcare schedule
        </p>
      </div>

      {/* Social Login Buttons (Google, Facebook, Apple) */}
      <SocialAuthButtons isLoading={isLoading} />

      {/* Divider */}
      <div className="relative my-6 flex items-center justify-center">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-neutral-200/80" />
        </div>
        <span className="relative bg-white px-3 text-xs font-medium tracking-wider text-neutral-400 uppercase">
          or continue with email
        </span>
      </div>

      {/* Email & Password Form */}
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        {/* Email Field */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="email"
            className="text-sm font-medium text-neutral-800"
          >
            Email address
          </label>
          <div className="relative">
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onBlur={() => setTouched((prev) => ({ ...prev, email: true }))}
              placeholder="you@example.com"
              className={`h-11 w-full rounded-xl border bg-neutral-50/60 pr-10 pl-3.5 text-sm text-neutral-950 transition-all outline-none placeholder:text-neutral-400 focus:bg-white ${
                touched.email && !isValidEmail
                  ? "border-red-500 ring-2 ring-red-500/15"
                  : "border-neutral-200 focus:border-neutral-950 focus:ring-2 focus:ring-neutral-950/10"
              }`}
            />
            <Mail
              size={17}
              className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-neutral-400"
            />
          </div>
          {touched.email && !isValidEmail && (
            <p className="text-xs text-red-500">
              Please enter a valid email address.
            </p>
          )}
        </div>

        {/* Password Field */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor="password"
              className="text-sm font-medium text-neutral-800"
            >
              Password
            </label>
            <span className="text-xs cursor-pointer font-medium text-neutral-500 underline-offset-4 transition-colors hover:text-neutral-950 hover:underline">
              Forgot password?
            </span>
          </div>

          <div className="relative">
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onBlur={() => setTouched((prev) => ({ ...prev, password: true }))}
              placeholder="Enter your password"
              className={`h-11 w-full rounded-xl border bg-neutral-50/60 pr-10 pl-3.5 text-sm text-neutral-950 transition-all outline-none placeholder:text-neutral-400 focus:bg-white ${
                touched.password && !isValidPassword
                  ? "border-red-500 ring-2 ring-red-500/15"
                  : "border-neutral-200 focus:border-neutral-950 focus:ring-2 focus:ring-neutral-950/10"
              }`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute top-1/2 right-3.5 -translate-y-1/2 cursor-pointer text-neutral-400 transition-colors hover:text-neutral-700 focus:outline-none"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>

          {touched.password && !isValidPassword && (
            <p className="text-xs text-red-500">Please enter your password.</p>
          )}
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isLoading}
          className="mt-2 inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-neutral-950 px-6 text-sm font-semibold text-white shadow-xs transition-all hover:bg-neutral-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <span>{isLoading ? "Logging in..." : "Log in"}</span>
          {!isLoading && <ArrowRight size={16} />}
        </button>
      </form>

      {/* Switch to Register */}
      <p className="mt-6 text-center text-sm text-neutral-600">
        Don&apos;t have an account?{" "}
        <Link
          href="/register"
          className="font-semibold text-neutral-950 underline-offset-4 hover:underline"
        >
          Sign up
        </Link>
      </p>

      {/* Terms & Privacy Footer */}
      <p className="mt-4 text-center text-xs leading-relaxed text-neutral-400">
        By logging in, you agree to Trimly&apos;s{" "}
        <Link
          href="/terms"
          className="text-neutral-600 underline-offset-2 hover:underline"
        >
          Terms of Service
        </Link>{" "}
        and{" "}
        <Link
          href="/privacy"
          className="text-neutral-600 underline-offset-2 hover:underline"
        >
          Privacy Policy
        </Link>
        .
      </p>
    </div>
  );
}
