import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { auth } from "@/auth";
import ReviewFormClient from "./ReviewFormClient";

function ReviewPageFallback() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#f8f9f6] px-5 text-sm text-[#738071]">
      <p role="status">후기 작성 화면을 불러오는 중이에요...</p>
    </main>
  );
}

export default function NewReviewPage() {
  return (
    <Suspense fallback={<ReviewPageFallback />}>
      <AuthenticatedReviewPage />
    </Suspense>
  );
}

async function AuthenticatedReviewPage() {
  await connection();
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login?callbackUrl=%2Freview%2Fnew");
  }

  return <ReviewFormClient />;
}