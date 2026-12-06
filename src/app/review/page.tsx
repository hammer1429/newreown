"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

type Review = {
  id: string;
  reviewerName: string;
  recipientName: string;
  rating: number;
  productTitle: string;
  location: string;
  text: string;
  createdAt: string;
  isTradeVerified: boolean;
};

type ReviewsResponse = {
  error?: string;
  reviews?: Review[];
};

function Stars({ rating }: { rating: number }) {
  return (
    <span
      aria-label={`${rating}점`}
      className="tracking-[0.08em] text-[#d6a84b]"
    >
      {Array.from({ length: 5 }, (_, index) => (
        <span className={index >= rating ? "text-[#dfe4dc]" : ""} key={index}>
          ★
        </span>
      ))}
    </span>
  );
}

function formatReviewDate(value: string): string {
  return new Intl.DateTimeFormat("ko-KR", {
    dateStyle: "medium",
    timeZone: "Asia/Seoul",
  }).format(new Date(value));
}

export default function ReviewPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [ratingFilter, setRatingFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState("recent");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadReviews() {
      try {
        const response = await fetch("/api/reviews/public", {
          cache: "no-store",
        });
        const result = (await response.json()) as ReviewsResponse;
        if (!response.ok) {
          throw new Error(result.error ?? "후기 내역을 불러오지 못했어요.");
        }
        if (!Array.isArray(result.reviews)) {
          throw new Error("후기 내역 응답을 확인할 수 없어요.");
        }

        if (active) {
          setReviews(result.reviews);
          setError("");
        }
      } catch (loadError) {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "후기 내역을 불러오지 못했어요.",
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadReviews();
    return () => {
      active = false;
    };
  }, [reloadKey]);

  const visibleReviews = useMemo(() => {
    const keyword = search.trim().toLocaleLowerCase("ko-KR");
    const filtered = reviews.filter((review) => {
      const matchesRating =
        ratingFilter === "all" || review.rating === Number(ratingFilter);
      const searchText = [
        review.reviewerName,
        review.recipientName,
        review.productTitle,
        review.location,
        review.text,
      ]
        .join(" ")
        .toLocaleLowerCase("ko-KR");
      return matchesRating && (!keyword || searchText.includes(keyword));
    });

    return filtered.sort((a, b) =>
      sortOrder === "rating"
        ? b.rating - a.rating || b.createdAt.localeCompare(a.createdAt)
        : b.createdAt.localeCompare(a.createdAt),
    );
  }, [ratingFilter, reviews, search, sortOrder]);

  const averageRating =
    reviews.length > 0
      ? (
          reviews.reduce((total, review) => total + review.rating, 0) /
          reviews.length
        ).toFixed(1)
      : null;

  return (
    <div className="min-h-screen bg-[#f8f9f6] text-[#263229]">
      <header className="sticky top-0 z-20 border-b border-[#e9ede7] bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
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
          <nav className="flex items-center gap-4 text-sm font-semibold text-[#647064]">
            <Link
              className="hidden transition hover:text-[#315d3d] sm:inline"
              href="/market"
            >
              동네마켓
            </Link>
            <Link className="text-[#315d3d]" href="/review">
              거래 후기
            </Link>
            <Link
              className="inline-flex h-9 items-center rounded-lg border border-[#dce6da] px-3.5 text-xs font-bold text-[#3c7653] transition hover:bg-[#f0f5ee]"
              href="/mypage"
            >
              마이페이지
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-12">
        <section className="mb-8 flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="mb-2 text-[10px] font-bold tracking-[0.18em] text-[#97a095]">
              NEIGHBORHOOD REVIEWS
            </p>
            <h1 className="text-3xl font-extrabold tracking-tight text-[#26392b] sm:text-4xl">
              거래 후기
            </h1>
            <p className="mt-2 text-sm text-[#738071]">
              이웃들이 직접 작성한 후기를 확인해 보세요.
            </p>
          </div>
          <Link
            className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#3c7653] px-5 text-sm font-bold text-white transition hover:bg-[#28583d]"
            href="/review/new"
          >
            후기 작성
          </Link>
        </section>

        <section
          aria-label="후기 요약"
          className="mb-6 grid gap-3 sm:grid-cols-2"
        >
          <div className="rounded-2xl border border-[#e7ece5] bg-white p-5 shadow-sm">
            <p className="text-xs font-semibold text-[#82947d]">공개 후기</p>
            <p className="mt-1 text-2xl font-extrabold text-[#3c7653]">
              {loading ? "—" : reviews.length}
              <span className="ml-1 text-sm font-semibold">건</span>
            </p>
          </div>
          <div className="rounded-2xl border border-[#e7ece5] bg-white p-5 shadow-sm">
            <p className="text-xs font-semibold text-[#82947d]">평균 별점</p>
            <p className="mt-1 text-2xl font-extrabold text-[#3c7653]">
              {averageRating ?? "—"}
              {averageRating ? (
                <span className="ml-1 text-sm font-semibold">/ 5</span>
              ) : null}
            </p>
          </div>
        </section>

        <section className="rounded-3xl border border-[#e7ece5] bg-white p-5 shadow-[0_14px_40px_rgba(63,95,71,0.05)] sm:p-8">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#edf0eb] pb-4">
            <div>
              <h2 className="font-bold text-[#465044]">전체 후기 내역</h2>
              <p className="mt-1 text-xs text-[#9aa198]">
                최근 등록된 후기 최대 300개를 보여줍니다.
              </p>
            </div>
            <span className="text-xs font-semibold text-[#8a9387]">
              {loading ? "불러오는 중..." : `${visibleReviews.length}건 표시`}
            </span>
          </div>

          <div className="mb-5 grid gap-3 sm:grid-cols-[minmax(0,1fr)_150px_150px]">
            <label className="flex h-11 items-center gap-2 rounded-lg border border-[#e2e8df] bg-[#fbfcfa] px-3 text-[#7b8579] focus-within:border-[#78a27c]">
              <span aria-hidden="true">⌕</span>
              <span className="sr-only">후기 검색</span>
              <input
                className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[#9aa198]"
                onChange={(event) => setSearch(event.target.value)}
                placeholder="이름, 상품 또는 후기 내용 검색"
                type="search"
                value={search}
              />
            </label>
            <label className="flex h-11 items-center rounded-lg border border-[#e2e8df] bg-[#fbfcfa] px-3 text-xs text-[#7b8579]">
              <span className="sr-only">별점 필터</span>
              <select
                className="w-full bg-transparent outline-none"
                onChange={(event) => setRatingFilter(event.target.value)}
                value={ratingFilter}
              >
                <option value="all">모든 별점</option>
                {[5, 4, 3, 2, 1].map((rating) => (
                  <option key={rating} value={rating}>
                    {rating}점 후기
                  </option>
                ))}
              </select>
            </label>
            <label className="flex h-11 items-center rounded-lg border border-[#e2e8df] bg-[#fbfcfa] px-3 text-xs text-[#7b8579]">
              <span className="sr-only">정렬 기준</span>
              <select
                className="w-full bg-transparent outline-none"
                onChange={(event) => setSortOrder(event.target.value)}
                value={sortOrder}
              >
                <option value="recent">최신순</option>
                <option value="rating">높은 평점순</option>
              </select>
            </label>
          </div>

          {error ? (
            <div
              aria-live="assertive"
              className="rounded-xl border border-rose-100 bg-rose-50 p-5 text-center text-sm text-rose-700"
              role="alert"
            >
              <p>{error}</p>
              <button
                className="mt-3 font-bold underline"
                onClick={() => {
                  setLoading(true);
                  setReloadKey((current) => current + 1);
                }}
                type="button"
              >
                다시 불러오기
              </button>
            </div>
          ) : loading ? (
            <div aria-busy="true" className="grid gap-3">
              {[1, 2, 3].map((item) => (
                <div
                  className="h-40 animate-pulse rounded-2xl border border-[#edf1eb] bg-[#fbfcfa]"
                  key={item}
                />
              ))}
            </div>
          ) : visibleReviews.length > 0 ? (
            <ul className="grid gap-3">
              {visibleReviews.map((review) => (
                <li
                  className="rounded-2xl border border-[#edf1eb] bg-[#fbfcfa] p-5 transition hover:border-[#d6e3d4] hover:bg-white sm:p-6"
                  key={review.id}
                >
                  <article>
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-bold text-[#344236]">
                          {review.reviewerName}
                          <span className="mx-2 text-[#a0a69d]">→</span>
                          {review.recipientName}
                        </p>
                        <div className="mt-2 flex items-center gap-2">
                          <Stars rating={review.rating} />
                          <span className="text-xs font-semibold text-[#d09b3f]">
                            {review.rating}.0
                          </span>
                          <span className="rounded-md bg-[#f1f5ee] px-2 py-1 text-[10px] font-semibold text-[#7b8678]">
                            {review.isTradeVerified ? "거래 인증" : "자유 작성"}
                          </span>
                        </div>
                      </div>
                      <time
                        className="text-xs font-medium text-[#a0a69d]"
                        dateTime={review.createdAt}
                      >
                        {formatReviewDate(review.createdAt)}
                      </time>
                    </div>
                    <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-7 text-[#667164]">
                      {review.text}
                    </p>
                    <div className="mt-4 border-t border-[#f0f2ee] pt-3">
                      <span className="rounded-md bg-[#f1f5ee] px-2.5 py-1 text-[11px] font-semibold text-[#7b8678]">
                        거래 상품 · {review.productTitle}
                        {review.location ? ` · ${review.location}` : ""}
                      </span>
                    </div>
                  </article>
                </li>
              ))}
            </ul>
          ) : (
            <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-[#dce4d9] bg-[#fbfcfa] px-6 text-center">
              <span aria-hidden="true" className="mb-3 text-4xl">
                ♡
              </span>
              <strong className="text-sm">
                {reviews.length === 0
                  ? "아직 등록된 후기가 없어요."
                  : "검색 조건에 맞는 후기가 없어요."}
              </strong>
              <p className="mt-2 text-xs text-[#939b91]">
                {reviews.length === 0
                  ? "첫 번째 후기를 작성해 이웃들과 경험을 나눠 보세요."
                  : "검색어나 별점 필터를 바꿔 다시 확인해 주세요."}
              </p>
            </div>
          )}
        </section>
      </main>

      <footer className="border-t border-[#e9ede7] bg-white px-5 py-6 text-xs text-[#9aa097] sm:px-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
          <span className="font-extrabold text-[#263229]">reown</span>
          <span>가까운 이웃과 함께하는 지속 가능한 거래</span>
          <span>© 2026 reown. All rights reserved.</span>
        </div>
      </footer>
    </div>
  );
}
