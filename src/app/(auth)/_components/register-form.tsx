"use client";

import React, { useState } from "react";
import { Eye, EyeOff, User, Mail, ArrowRight } from "lucide-react";
import Link from "next/link";
import toast from "react-hot-toast";
import { useRouter, useSearchParams } from "next/navigation";
import { SocialAuthButtons } from "./social-auth-buttons";
import { PasswordChecklist, PasswordRule } from "./password-checklist";
import { signUp } from "@/lib/auth-client";

export default function RegisterForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isPasswordFocused, setIsPasswordFocused] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/login";

  const [touched, setTouched] = useState({
    name: false,
    email: false,
    password: false,
    confirmPassword: false,
  });

  // Validations
  const isValidName = name.trim().length >= 2;
  const isValidEmail = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(email);

  const passwordRules: PasswordRule[] = [
    { label: "At least 6 characters", test: password.length >= 6 },
    { label: "At least one uppercase letter", test: /[A-Z]/.test(password) },
    { label: "At least one lowercase letter", test: /[a-z]/.test(password) },
    { label: "At least one number", test: /[0-9]/.test(password) },
  ];

  const isValidPassword = passwordRules.every((rule) => rule.test);
  const isValidConfirmPassword =
    confirmPassword.length > 0 && confirmPassword === password;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setTouched({
      name: true,
      email: true,
      password: true,
      confirmPassword: true,
    });

    if (
      !isValidName ||
      !isValidEmail ||
      !isValidPassword ||
      !isValidConfirmPassword
    ) {
      return;
    }

    setIsLoading(true);
    try {
      const { error } = await signUp.email({
        email: email.trim(),
        password,
        name: name.trim(),
      });

      if (error) {
        toast.error(error.message || "Failed to create account");
        return;
      }

      toast.success("Account created successfully! Log in to continue.");
      router.push(callbackUrl);
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-[440px] rounded-3xl border border-neutral-200/80 bg-white/95 p-6 shadow-[0_20px_50px_-15px_rgba(0,0,0,0.07)] backdrop-blur-md sm:p-9">
      {/* Header Section */}
      <div className="mb-6 text-center">
        <h1 className="text-2xl font-bold tracking-tight text-neutral-950 sm:text-[26px]">
          Create your account
        </h1>
        <p className="mt-1.5 text-sm text-neutral-600">
          Book top-rated salons, spas, and selfcare experts
        </p>
      </div>

      {/* Social Register Buttons */}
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

      {/* Registration Form */}
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        {/* Name Field */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="name"
            className="text-sm font-medium text-neutral-800"
          >
            Full name
          </label>
          <div className="relative">
            <input
              id="name"
              name="name"
              type="text"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onBlur={() => setTouched((prev) => ({ ...prev, name: true }))}
              placeholder="Alex Morgan"
              className={`h-11 w-full rounded-xl border bg-neutral-50/60 pr-10 pl-3.5 text-sm text-neutral-950 transition-all outline-none placeholder:text-neutral-400 focus:bg-white ${
                touched.name && !isValidName
                  ? "border-red-500 ring-2 ring-red-500/15"
                  : "border-neutral-200 focus:border-neutral-950 focus:ring-2 focus:ring-neutral-950/10"
              }`}
            />
            <User
              size={17}
              className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-neutral-400"
            />
          </div>
          {touched.name && !isValidName && (
            <p className="text-xs text-red-500">
              Please enter your full name (at least 2 characters).
            </p>
          )}
        </div>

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

        {/* Password Field with Responsive Floating Tooltip */}
        <div className="relative flex flex-col gap-1.5">
          <label
            htmlFor="password"
            className="text-sm font-medium text-neutral-800"
          >
            Password
          </label>
          <div className="relative">
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onFocus={() => setIsPasswordFocused(true)}
              onBlur={() => {
                setIsPasswordFocused(false);
                setTouched((prev) => ({ ...prev, password: true }));
              }}
              placeholder="Create a strong password"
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

          {/* Floating Checklist: Above input on mobile/tablet, Right side on desktop */}
          {isPasswordFocused && (
            <div className="animate-in fade-in slide-in-from-bottom-2 lg:slide-in-from-left-2 absolute bottom-[calc(100%+10px)] left-0 z-30 w-full rounded-2xl border border-neutral-200/90 bg-white p-4 shadow-xl lg:top-0 lg:bottom-auto lg:left-[calc(100%+14px)] lg:w-72">
              <PasswordChecklist rules={passwordRules} />
            </div>
          )}

          {touched.password && !isValidPassword && !isPasswordFocused && (
            <p className="text-xs text-red-500">
              Password does not meet all requirements.
            </p>
          )}
        </div>

        {/* Confirm Password Field */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="confirmPassword"
            className="text-sm font-medium text-neutral-800"
          >
            Confirm password
          </label>
          <div className="relative">
            <input
              id="confirmPassword"
              name="confirmPassword"
              type={showConfirmPassword ? "text" : "password"}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              onBlur={() =>
                setTouched((prev) => ({ ...prev, confirmPassword: true }))
              }
              placeholder="Re-enter your password"
              className={`h-11 w-full rounded-xl border bg-neutral-50/60 pr-10 pl-3.5 text-sm text-neutral-950 transition-all outline-none placeholder:text-neutral-400 focus:bg-white ${
                touched.confirmPassword && !isValidConfirmPassword
                  ? "border-red-500 ring-2 ring-red-500/15"
                  : "border-neutral-200 focus:border-neutral-950 focus:ring-2 focus:ring-neutral-950/10"
              }`}
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword((prev) => !prev)}
              className="absolute top-1/2 right-3.5 -translate-y-1/2 cursor-pointer text-neutral-400 transition-colors hover:text-neutral-700 focus:outline-none"
              aria-label={
                showConfirmPassword ? "Hide password" : "Show password"
              }
            >
              {showConfirmPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
          {touched.confirmPassword && !isValidConfirmPassword && (
            <p className="text-xs text-red-500">
              {confirmPassword.length === 0
                ? "Please confirm your password."
                : "Passwords do not match."}
            </p>
          )}
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isLoading}
          className="mt-2 inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-neutral-950 px-6 text-sm font-semibold text-white shadow-xs transition-all hover:bg-neutral-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <span>{isLoading ? "Creating account..." : "Create account"}</span>
          {!isLoading && <ArrowRight size={16} />}
        </button>
      </form>

      {/* Switch to Login */}
      <p className="mt-6 text-center text-sm text-neutral-600">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-semibold text-neutral-950 underline-offset-4 hover:underline"
        >
          Log in
        </Link>
      </p>

      {/* Terms & Privacy Footer */}
      <p className="mt-4 text-center text-xs leading-relaxed text-neutral-400">
        By creating an account, you agree to Trimly&apos;s{" "}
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
