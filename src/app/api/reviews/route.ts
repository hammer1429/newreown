import { auth } from "@/auth";
import {
  getMannerProfile,
  listUserReviews,
  submitIndependentReview,
} from "@/lib/reviews-db";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export async function GET() {
  const session = await auth();
  if (!session?.user.id) {
    return Response.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  const [profile, reviews] = await Promise.all([
    getMannerProfile(session.user.id),
    listUserReviews(session.user.id),
  ]);
  return Response.json(
    {
      name: session.user.name?.trim() || "reown 이웃",
      profile,
      ...reviews,
    },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user.id) {
    return Response.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }
  if (!request.headers.get("content-type")?.includes("application/json")) {
    return Response.json(
      { error: "요청 형식이 올바르지 않습니다." },
      { status: 415 },
    );
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return Response.json(
      { error: "후기 내용을 확인해 주세요." },
      { status: 400 },
    );
  }

  if (
    !isRecord(payload) ||
    typeof payload.recipientName !== "string" ||
    typeof payload.productTitle !== "string" ||
    typeof payload.rating !== "number" ||
    !Number.isInteger(payload.rating) ||
    payload.rating < 1 ||
    payload.rating > 5 ||
    typeof payload.text !== "string"
  ) {
    return Response.json(
      { error: "상대방, 상품명, 별점과 후기 내용을 확인해 주세요." },
      { status: 400 },
    );
  }

  const recipientName = payload.recipientName.trim();
  const productTitle = payload.productTitle.trim();
  const text = payload.text.trim();
  if (
    !recipientName ||
    recipientName.length > 60 ||
    !productTitle ||
    productTitle.length > 100 ||
    !text ||
    text.length > 1000
  ) {
    return Response.json(
      {
        error:
          "상대방 이름은 1~60자, 상품명은 1~100자, 후기는 1~1,000자로 입력해 주세요.",
      },
      { status: 400 },
    );
  }

  await submitIndependentReview({
    reviewerId: session.user.id,
    reviewerName: session.user.name?.trim() || "reown 이웃",
    recipientName,
    productTitle,
    rating: payload.rating,
    text,
  });

  return Response.json(
    { success: true },
    { status: 201, headers: { "Cache-Control": "private, no-store" } },
  );
}
