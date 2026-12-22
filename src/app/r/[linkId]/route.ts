import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { uuidSchema } from "@/lib/validations";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ linkId: string }> }
) {
  const { linkId } = await params;
  const parsedId = uuidSchema.safeParse(linkId);

  if (!parsedId.success) {
    return NextResponse.json({ error: "Invalid link id" }, { status: 400 });
  }

  const supabase = await createClient();
  const { data: destinationUrl, error } = await supabase.rpc(
    "increment_link_clicks",
    { target_link_id: parsedId.data }
  );

  if (error || typeof destinationUrl !== "string" || !destinationUrl) {
    const fallbackUrl = new URL("/", request.url);
    return NextResponse.redirect(fallbackUrl, { status: 302 });
  }

  // Defense-in-depth: validate protocol before issuing redirect.
  try {
    const parsedUrl = new URL(destinationUrl);
    if (parsedUrl.protocol !== "https:" && parsedUrl.protocol !== "http:") {
      return NextResponse.json({ error: "Unsafe redirect URL" }, { status: 400 });
    }
    return NextResponse.redirect(parsedUrl.toString(), { status: 307 });
  } catch {
    return NextResponse.json({ error: "Malformed destination URL" }, { status: 400 });
  }
}
