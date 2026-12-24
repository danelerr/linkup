import type { Metadata } from "next";
import { headers } from "next/headers";
import { AchievementsForm } from "@/components/achievements-form";
import { ProfileForm } from "@/components/profile-form";
import { AccountDataActions } from "@/components/account-data-actions";
import { ChangePasswordForm } from "@/components/change-password-form";
import { EmailNoticesForm } from "@/components/email-notices-form";
import { PageHeader } from "@/components/ui/layout";
import { getTrajectory } from "@/lib/achievements";
import { getAuth } from "@/lib/auth";
import { requireSyncedUser } from "@/lib/current-user";
import { todayIso } from "@/lib/dates";
import { emailEnabled } from "@/lib/email";
import { getEmailNotices, remindersEnabled } from "@/lib/notices";
import { getProfile } from "@/lib/user-data";
import { safeRelativeReturnPath } from "@/lib/session";

export const metadata: Metadata = {
  title: "Perfil",
  robots: { index: false, follow: false },
};

export default async function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ return_to?: string }>;
}) {
  const user = await requireSyncedUser("/para-ti/perfil");
  const params = await searchParams;
  const returnTo = params.return_to
    ? safeRelativeReturnPath(params.return_to)
    : undefined;
  const [profile, trajectory] = await Promise.all([
    getProfile(user.userId),
    getTrajectory(user.userId),
  ]);
  // Accounts created with an email code start without a password.
  const accounts = await (
    await getAuth()
  ).api.listUserAccounts({ headers: await headers() });
  const hasPassword = accounts.some(
    (account) => account.providerId === "credential",
  );
  return (
    <div className="grid gap-10">
      <PageHeader
        title="Perfil"
        description="Es privado. Solo lo ve una organización cuando postulas a ella dentro de LinkUp."
      />
      <AchievementsForm
        items={trajectory}
        year={Number(todayIso().slice(0, 4))}
      />
      <ProfileForm initialProfile={profile} returnTo={returnTo} />
      {emailEnabled() && (
        <EmailNoticesForm
          email={user.email}
          initialEnabled={await getEmailNotices(user.userId)}
          daily={remindersEnabled()}
        />
      )}
      <ChangePasswordForm
        email={user.email}
        hasPassword={hasPassword}
        emailCodes={emailEnabled()}
      />
      <AccountDataActions />
    </div>
  );
}
