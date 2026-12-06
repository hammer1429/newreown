"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

const fieldClassName =
  "h-12 w-full rounded-lg border border-[#e2e8df] bg-white px-4 text-sm text-[#263229] outline-none transition focus:border-[#78a27c] focus:ring-3 focus:ring-[#78a27c]/15";

export default function ReviewFormClient() {
  const router = useRouter();
  const [rating, setRating] = useState(5);
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    const formData = new FormData(event.currentTarget);
    const payload = {
      recipientName: String(formData.get("recipientName") ?? "").trim(),
      productTitle: String(formData.get("productTitle") ?? "").trim(),
      rating,
      text: String(formData.get("text") ?? "").trim(),
    };

    setMessage("");
    setIsSubmitting(true);
    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = (await response.json().catch(() => ({}))) as {
        error?: string;
      };

      if (!response.ok) {
        throw new Error(result.error ?? "후기 등록에 실패했어요.");
      }

      router.push("/review");
      router.refresh();
    } catch (error) {
      setMessage(
        error instanceof Error && error.message
          ? error.message
          : "후기 등록에 실패했어요.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f8f9f6] px-5 py-7 text-[#263229] sm:px-8">
      <div className="mx-auto max-w-3xl">
        <header className="flex items-center justify-between">
          <Link
            aria-label="reown 홈"
            className="inline-flex items-center gap-2 text-xl font-extrabold tracking-tight"
            href="/"
          >
            <span className="grid size-8 place-items-center rounded-xl rounded-bl-sm bg-[#3c7653] text-lg italic text-white">
              r
            </span>
            reown
          </Link>
          <Link
            className="text-sm font-semibold text-[#687367] transition hover:text-[#315d3d]"
            href="/review"
          >
            후기 목록으로
          </Link>
        </header>

        <section className="mt-10 rounded-2xl border border-[#e9ede7] bg-white p-6 shadow-sm sm:mt-14 sm:p-10">
          <div className="mb-8">
            <p className="mb-2 text-xs font-bold tracking-[0.18em] text-[#7da17d]">
              NEIGHBORHOOD REVIEWS
            </p>
            <h1 className="text-3xl font-extrabold tracking-tight">
              새 후기 작성
            </h1>
            <p className="mt-3 text-sm text-[#7b8579]">
              거래 상대와 상품 정보를 적고 경험을 이웃들과 나눠 주세요.
            </p>
          </div>

          <div className="mb-7 rounded-xl bg-[#f2f6ef] p-4 text-xs leading-5 text-[#60715e]">
            이 후기는 직접 작성하는 공개 후기입니다. 거래 인증이 되지 않으며
            상대방의 매너온도에는 반영되지 않습니다.
          </div>

          <form className="grid gap-6" onSubmit={handleSubmit}>
            <div className="grid gap-2">
              <label
                className="text-sm font-semibold text-[#424b41]"
                htmlFor="review-recipient"
              >
                거래 상대방 이름 또는 닉네임
              </label>
              <input
                className={fieldClassName}
                id="review-recipient"
                maxLength={60}
                name="recipientName"
                placeholder="상대방의 이름이나 닉네임을 입력해 주세요"
                required
              />
            </div>

            <div className="grid gap-2">
              <label
                className="text-sm font-semibold text-[#424b41]"
                htmlFor="review-product"
              >
                상품명
              </label>
              <input
                className={fieldClassName}
                id="review-product"
                maxLength={100}
                name="productTitle"
                placeholder="거래한 상품명을 입력해 주세요"
                required
              />
            </div>

            <fieldset>
              <legend className="text-sm font-semibold text-[#424b41]">
                별점
              </legend>
              <div className="mt-2 flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    aria-label={`${value}점`}
                    aria-pressed={rating === value}
                    className={`text-3xl transition ${
                      rating >= value ? "text-[#d6a84b]" : "text-[#dfe4dc]"
                    }`}
                    key={value}
                    onClick={() => setRating(value)}
                    type="button"
                  >
                    ★
                  </button>
                ))}
                <span className="ml-2 text-sm font-semibold text-[#8a9387]">
                  {rating}점
                </span>
              </div>
            </fieldset>

            <div className="grid gap-2">
              <label
                className="text-sm font-semibold text-[#424b41]"
                htmlFor="review-text"
              >
                후기 내용
              </label>
              <textarea
                className="min-h-64 w-full resize-y rounded-lg border border-[#e2e8df] bg-white px-4 py-3 text-sm leading-6 text-[#263229] outline-none transition placeholder:text-[#a5ada2] focus:border-[#78a27c] focus:ring-3 focus:ring-[#78a27c]/15"
                id="review-text"
                maxLength={1000}
                name="text"
                placeholder="거래 경험과 느낀 점을 적어 주세요."
                required
              />
            </div>

            <p
              aria-live="polite"
              className="min-h-5 text-center text-xs text-[#a15c42]"
              role="alert"
            >
              {message}
            </p>

            <div className="flex flex-col-reverse gap-3 border-t border-[#edf0eb] pt-5 sm:flex-row sm:justify-end">
              <Link
                className="inline-flex h-11 items-center justify-center rounded-lg border border-[#dce6da] px-5 text-sm font-semibold text-[#687367] transition hover:bg-[#f8faf7]"
                href="/review"
              >
                취소
              </Link>
              <button
                className="h-11 rounded-lg bg-[#3c7653] px-6 text-sm font-bold text-white transition hover:bg-[#28583d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3c7653] disabled:cursor-not-allowed disabled:opacity-60"
                disabled={isSubmitting}
                type="submit"
              >
                {isSubmitting ? "등록 중..." : "후기 등록"}
              </button>
            </div>
          </form>
        </section>

        <footer className="mt-8 border-t border-[#e9ede7] py-6 text-center text-xs text-[#a0a69d]">
          © 2026 reown. All rights reserved.
        </footer>
      </div>
    </main>
  );
}
