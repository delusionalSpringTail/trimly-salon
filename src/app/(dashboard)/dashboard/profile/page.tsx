import type { Metadata } from "next";
import { ProfileSettings } from "../../_components/profile-settings";

export const metadata: Metadata = {
  title: "My Profile — Trimly",
};

export default function ProfilePage() {
  return <ProfileSettings />;
}
