import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth-form";
import { Brand } from "@/components/brand";
import { BrandDeck } from "@/components/brand-deck";
import { StickerDefs } from "@/components/stickers";
import { emailEnabled } from "@/lib/email";
import { getCurrentUser } from "@/lib/session";
import { safeRelativeReturnPath } from "@/lib/navigation";

export const metadata: Metadata = {
  title: "Ingresar",
  robots: { index: false, follow: false },
};

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ return_to?: string; cuenta?: string }>;
}) {
  const params = await searchParams;
  const returnTo = safeRelativeReturnPath(params.return_to || "/para-ti");
  if (await getCurrentUser()) redirect(returnTo);
  return (
    <main
      id="main-content"
      className="flex min-h-dvh flex-col bg-mint px-4 py-5 sm:px-6"
    >
      <StickerDefs />
      <div className="grain" aria-hidden="true" />
      <Brand />
      <div className="mx-auto grid w-full max-w-[980px] flex-1 items-center gap-16 py-12 lg:grid-cols-[minmax(0,440px)_1fr]">
        <div className="taped rounded-panel bg-paper p-6 pt-8 shadow-paper [--tape-r:-3deg] [--tape-x:28%] sm:p-9 sm:pt-10">
          <AuthForm
            returnTo={returnTo}
            emailCodes={emailEnabled()}
            // Actions that need an account send people here with ?cuenta=nueva.
            newAccount={params.cuenta === "nueva"}
          />
        </div>
        <BrandDeck className="max-w-[340px] justify-self-center max-lg:hidden" />
      </div>
    </main>
  );
}
