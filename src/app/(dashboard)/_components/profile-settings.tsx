"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  Camera,
  Mail,
  User,
  CalendarDays,
  Check,
  Loader2,
  X,
  ShieldCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useSession, updateUser } from "@/lib/auth-client";
import { uploadImageToImgBB } from "@/lib/imgbb";
import { ROLE_META, normalizeRole } from "./nav-config";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

export function ProfileSettings() {
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Store only local overrides; null falls back to session.user
  const [editedName, setEditedName] = useState<string | null>(null);
  const [localPreview, setLocalPreview] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Clean up object URL on unmount or when preview changes
  useEffect(() => {
    return () => {
      if (localPreview) {
        URL.revokeObjectURL(localPreview);
      }
    };
  }, [localPreview]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file (JPG, PNG, or WebP).");
      e.target.value = "";
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      toast.error("Image size must be under 5MB.");
      e.target.value = "";
      return;
    }

    setSelectedFile(file);
    setLocalPreview(URL.createObjectURL(file));
  };

  const handleClearSelectedPhoto = () => {
    setSelectedFile(null);
    setLocalPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleDiscardChanges = () => {
    setEditedName(null);
    handleClearSelectedPhoto();
  };

  if (isPending) {
    return (
      <div className="max-w-3xl animate-pulse space-y-6">
        <div className="space-y-2">
          <div className="h-7 w-44 rounded-lg bg-neutral-200/80" />
          <div className="h-4 w-72 rounded-lg bg-neutral-200/60" />
        </div>
        <div className="overflow-hidden rounded-3xl border border-neutral-200/80 bg-white shadow-2xs">
          <div className="h-28 bg-fuchsia-100/40" />
          <div className="space-y-5 p-6 sm:p-8">
            <div className="flex items-center gap-4">
              <div className="-mt-14 h-24 w-24 rounded-full border-4 border-white bg-neutral-200/80" />
              <div className="space-y-2">
                <div className="h-5 w-36 rounded bg-neutral-200/80" />
                <div className="h-4 w-52 rounded bg-neutral-200/60" />
              </div>
            </div>
            <div className="h-11 w-full rounded-xl bg-neutral-200/60" />
            <div className="h-11 w-full rounded-xl bg-neutral-200/60" />
          </div>
        </div>
      </div>
    );
  }

  if (!session?.user) return null;

  const user = session.user;
  const role = normalizeRole((user as { role?: string }).role);
  const roleMeta = ROLE_META[role];

  // Derived values without syncing state via useEffect
  const currentName = editedName ?? user.name ?? "";
  const currentImage = localPreview ?? user.image ?? null;

  const initials = (user.name || "U")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  const joinedDate = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    : null;

  const trimmedName = currentName.trim();
  const isNameInvalid = editedName !== null && trimmedName.length < 2;
  const hasChanges =
    trimmedName !== (user.name || "").trim() || selectedFile !== null;

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (trimmedName.length < 2) {
      toast.error("Name must be at least 2 characters.");
      return;
    }

    setIsSaving(true);
    try {
      let uploadedImageUrl = user.image || undefined;

      // Upload new avatar to ImgBB if the user selected a file
      if (selectedFile) {
        uploadedImageUrl = await uploadImageToImgBB(selectedFile);
      }

      const { error } = await updateUser({
        name: trimmedName,
        ...(uploadedImageUrl ? { image: uploadedImageUrl } : {}),
      });

      if (error) {
        toast.error(error.message || "Failed to update profile.");
        return;
      }

      // Clear local overrides so UI displays the updated session data
      setEditedName(null);
      handleClearSelectedPhoto();

      toast.success("Profile updated successfully!");
      router.refresh();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Error updating profile."
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      {/* Page Heading */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-neutral-950">
          My Profile
        </h2>
        <p className="mt-1 text-sm text-neutral-600">
          Manage your display name and profile photo across Trimly.
        </p>
      </div>

      {/* Main Profile Card */}
      <div className="overflow-hidden rounded-3xl border border-neutral-200/80 bg-white shadow-2xs">
        {/* Soft Gradient Cover Strip */}
        <div className="h-24 bg-gradient-to-r from-fuchsia-100/80 via-purple-100/50 to-neutral-100/60 sm:h-28" />

        {/* Profile Overview Row */}
        <div className="border-b border-neutral-100 px-6 pb-6 sm:px-8">
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-end sm:gap-5">
            {/* Avatar + Camera Button */}
            <div className="relative -mt-12 shrink-0 sm:-mt-14">
              {currentImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={currentImage}
                  alt={user.name || "Profile picture"}
                  referrerPolicy="no-referrer"
                  className="h-24 w-24 rounded-full border-4 border-white bg-neutral-100 object-cover shadow-sm sm:h-28 sm:w-28"
                />
              ) : (
                <div className="flex h-24 w-24 items-center justify-center rounded-full border-4 border-white bg-neutral-950 text-2xl font-bold text-white shadow-sm sm:h-28 sm:w-28 sm:text-3xl">
                  {initials}
                </div>
              )}

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                aria-label="Change profile picture"
                className="absolute right-0.5 bottom-0.5 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-800 shadow-sm transition-colors hover:bg-neutral-100"
              >
                <Camera className="h-4 w-4" />
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>

            {/* Name, Email & Role Badge */}
            <div className="flex-1 text-center sm:pb-1 sm:text-left">
              <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                <h3 className="text-xl font-bold tracking-tight text-neutral-950">
                  {user.name || "Trimly User"}
                </h3>
                <span
                  className={cn(
                    "rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide",
                    roleMeta.badgeClass
                  )}
                >
                  {roleMeta.label}
                </span>
              </div>
              <p className="mt-0.5 text-sm text-neutral-500">{user.email}</p>
              {joinedDate && (
                <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs text-neutral-400">
                  <CalendarDays className="h-3.5 w-3.5" />
                  <span>Member since {joinedDate}</span>
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Edit Form */}
        <form onSubmit={handleSave} className="space-y-5 p-6 sm:p-8">
          {/* Photo Upload Helper Box */}
          <div className="flex flex-col justify-between gap-3 rounded-2xl border border-neutral-200/80 bg-neutral-50/50 p-4 sm:flex-row sm:items-center">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-neutral-900">
                {selectedFile ? selectedFile.name : "Profile photo"}
              </p>
              <p className="text-xs text-neutral-500">
                {selectedFile
                  ? "Ready to upload when you save changes."
                  : "JPG, PNG, or WebP. Maximum file size 5MB."}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-neutral-200 bg-white px-3.5 py-2 text-xs font-semibold text-neutral-800 shadow-2xs transition-colors hover:border-neutral-300 hover:bg-neutral-50"
              >
                <Camera className="h-3.5 w-3.5" />
                <span>{selectedFile ? "Change" : "Upload photo"}</span>
              </button>

              {selectedFile && (
                <button
                  type="button"
                  onClick={handleClearSelectedPhoto}
                  aria-label="Remove selected photo"
                  className="cursor-pointer rounded-xl border border-neutral-200 bg-white p-2 text-neutral-500 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Full Name Field */}
          <div className="space-y-1.5">
            <label
              htmlFor="profile-name"
              className="text-sm font-medium text-neutral-800"
            >
              Full name
            </label>
            <div className="relative">
              <input
                id="profile-name"
                type="text"
                autoComplete="name"
                value={currentName}
                onChange={(e) => setEditedName(e.target.value)}
                placeholder="Your full name"
                className={cn(
                  "h-11 w-full rounded-xl border bg-neutral-50/60 pr-10 pl-3.5 text-sm text-neutral-950 transition-all outline-none placeholder:text-neutral-400 focus:bg-white",
                  isNameInvalid
                    ? "border-red-500 ring-2 ring-red-500/15"
                    : "border-neutral-200 focus:border-neutral-950 focus:ring-2 focus:ring-neutral-950/10"
                )}
              />
              <User className="pointer-events-none absolute top-1/2 right-3.5 h-4.5 w-4.5 -translate-y-1/2 text-neutral-400" />
            </div>
            {isNameInvalid && (
              <p className="text-xs text-red-500">
                Name must be at least 2 characters.
              </p>
            )}
          </div>

          {/* Read-Only Account Fields */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Email */}
            <div className="space-y-1.5">
              <label
                htmlFor="profile-email"
                className="text-sm font-medium text-neutral-800"
              >
                Email address
              </label>
              <div className="relative">
                <input
                  id="profile-email"
                  type="email"
                  value={user.email || ""}
                  disabled
                  className="h-11 w-full cursor-not-allowed rounded-xl border border-neutral-200/80 bg-neutral-100/70 pr-10 pl-3.5 text-sm text-neutral-500"
                />
                <Mail className="pointer-events-none absolute top-1/2 right-3.5 h-4.5 w-4.5 -translate-y-1/2 text-neutral-400" />
              </div>
              <p className="text-xs text-neutral-400">
                Email cannot be changed directly.
              </p>
            </div>

            {/* Role */}
            <div className="space-y-1.5">
              <label
                htmlFor="profile-role"
                className="text-sm font-medium text-neutral-800"
              >
                Account role
              </label>
              <div className="relative">
                <input
                  id="profile-role"
                  type="text"
                  value={roleMeta.label}
                  disabled
                  className="h-11 w-full cursor-not-allowed rounded-xl border border-neutral-200/80 bg-neutral-100/70 pr-10 pl-3.5 text-sm text-neutral-500"
                />
                <ShieldCheck className="pointer-events-none absolute top-1/2 right-3.5 h-4.5 w-4.5 -translate-y-1/2 text-neutral-400" />
              </div>
              <p className="text-xs text-neutral-400">
                Managed by your account settings.
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-neutral-100 pt-5">
            {hasChanges && (
              <button
                type="button"
                onClick={handleDiscardChanges}
                disabled={isSaving}
                className="inline-flex h-11 cursor-pointer items-center justify-center rounded-full border border-neutral-200 bg-white px-5 text-sm font-medium text-neutral-700 transition-colors hover:border-neutral-300 hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancel
              </button>
            )}

            <button
              type="submit"
              disabled={isSaving || !hasChanges || trimmedName.length < 2}
              className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-neutral-950 px-6 text-sm font-semibold text-white shadow-xs transition-all hover:bg-neutral-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSaving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Check className="h-4 w-4" />
                  <span>Save changes</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
