import { listPublicReviews } from "@/lib/reviews-db";

export async function GET() {
  const reviews = await listPublicReviews();
  return Response.json(
    { reviews },
    { headers: { "Cache-Control": "no-store" } },
  );
}
