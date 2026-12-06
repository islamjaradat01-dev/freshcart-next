import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { FiLock, FiMapPin, FiUser } from "react-icons/fi";
import { authOptions } from "@/auth";
import { PageHeader } from "@/components/ui/Common";
import ProfileForm from "@/components/profile/ProfileForm";
import ChangePasswordForm from "@/components/profile/ChangePasswordForm";
import AddressManager from "@/components/profile/AddressManager";
import { getAddresses } from "@/services/user";
import { param, type SearchParams } from "@/lib/utils";

export const metadata: Metadata = { title: "My account" };

const TABS = [
  { id: "account", label: "Account details", icon: FiUser },
  { id: "addresses", label: "Addresses", icon: FiMapPin },
  { id: "password", label: "Change password", icon: FiLock },
] as const;

export default async function ProfilePage({ searchParams }: { searchParams: SearchParams }) {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login?callbackUrl=/profile");

  const requested = param((await searchParams).tab);
  const tab = TABS.some((t) => t.id === requested) ? requested : "account";
  const addresses = tab === "addresses" ? await getAddresses() : [];

  return (
    <>
      <PageHeader title="My account" subtitle={`Hello, ${session.user.name}`} />
      <div className="container-x grid gap-8 py-8 lg:grid-cols-[240px_1fr]">
        <nav className="card h-fit p-2">
          {TABS.map(({ id, label, icon: Icon }) => (
            <Link
              key={id}
              href={id === "account" ? "/profile" : `/profile?tab=${id}`}
              className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium ${tab === id ? "bg-green-50 text-green-700" : "text-gray-700 hover:bg-gray-50"}`}
            >
              <Icon /> {label}
            </Link>
          ))}
          <Link href="/allorders" className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50">
            📦 My orders
          </Link>
        </nav>
        <div className="card p-6">
          {tab === "account" && <ProfileForm name={session.user.name ?? ""} email={session.user.email ?? ""} />}
          {tab === "addresses" && <AddressManager addresses={addresses} />}
          {tab === "password" && <ChangePasswordForm />}
        </div>
      </div>
    </>
  );
}
