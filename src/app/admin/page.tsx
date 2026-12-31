import type { Metadata } from "next";
import { SITE } from "@/data/site";
import { AdminShell } from "@/components/admin/AdminShell";

export const metadata: Metadata = {
  title: `Admin Panel | ${SITE.shortName}`,
  description: "Owner content management and operations dashboard (demo stub).",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return <AdminShell />;
}
