import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { auth } from "@/auth";
import NoticeForm from "@/components/NoticeForm";

async function NewNotice() {
  await connection();
  const session = await auth();

  if (!session?.user.id) {
    redirect("/login?callbackUrl=%2Fnotice%2Fnew");
  }
  if (session.user.role !== "admin") {
    return (
      <main className="grid min-h-screen place-items-center bg-[#f8f9f6] px-5 text-[#263229]">
        <section className="max-w-md rounded-2xl border border-[#e7ece5] bg-white p-8 text-center shadow-sm">
          <h1 className="text-xl font-extrabold">관리자만 공지를 작성할 수 있어요</h1>
          <p className="mt-3 text-sm leading-6 text-[#738071]">
            관리자 계정으로 로그인한 뒤 공지사항의 새 글 작성 버튼을 이용해 주세요.
          </p>
          <Link
            className="mt-6 inline-flex h-10 items-center rounded-lg bg-[#3c7653] px-4 text-sm font-bold text-white transition hover:bg-[#28583d]"
            href="/notice"
          >
            공지사항으로 돌아가기
          </Link>
        </section>
      </main>
    );
  }

  return <NoticeForm />;
}

export default function NewNoticePage() {
  return (
    <Suspense
      fallback={
        <main
          aria-busy="true"
          className="min-h-screen bg-[#f8f9f6] px-5 py-14 text-center text-sm text-[#687367]"
        >
          작성 권한을 확인하는 중...
        </main>
      }
    >
      <NewNotice />
    </Suspense>
  );
}
