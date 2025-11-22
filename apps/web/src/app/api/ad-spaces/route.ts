import { NextResponse } from "next/server";
import { listAdSpaces, setAdSpace } from "@/lib/ad-store";

export async function GET() {
  const list = listAdSpaces();
  return NextResponse.json({ result: list }, { status: 200 });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { fid, price, typesBitmap, owner, txHash } = body;
    if (!fid || typeof price !== "number" || typeof typesBitmap !== "number") {
      return NextResponse.json({ error: "missing fields" }, { status: 400 });
    }

    setAdSpace({ fid: Number(fid), price: Number(price), typesBitmap: Number(typesBitmap), owner, txHash });
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
