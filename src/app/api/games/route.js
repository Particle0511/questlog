import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q");

    if (!q) return NextResponse.json([]);

    // 1. Search the actual Games database for the title
    const games = await db.game.findMany({
      where: {
        title: {
          contains: q,
          mode: "insensitive" 
        }
      },
      take: 10, 
      select: {
        id: true,
        title: true,
        coverImageUrl: true
      }
    });

    return NextResponse.json(games);

  } catch (error) {
    console.error("Games Search GET Error:", error);
    return NextResponse.json({ error: "Failed to fetch games" }, { status: 500 });
  }
}