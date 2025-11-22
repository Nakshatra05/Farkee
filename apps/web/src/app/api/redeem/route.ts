import { NextResponse } from "next/server";
import { addRedemption } from "@/lib/ad-store";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { fid, buyer, adType, text, txHash } = body;
    if (!fid || !buyer || typeof adType !== "number" || !text) {
      return NextResponse.json({ error: "missing fields" }, { status: 400 });
    }

    addRedemption({ fid: Number(fid), buyer, adType: Number(adType), text, txHash });
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
