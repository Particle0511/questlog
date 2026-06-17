import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../../../../lib/auth";
import { db } from "../../../../lib/db";


export const dynamic = "force-dynamic";

export async function GET(request, { params }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id: gameId } = await params;

    const game = await db.game.findUnique({
      where: { id: gameId }
    });

    if (!game) return NextResponse.json({ error: "Game not found" }, { status: 404 });

    const libraryEntry = await db.library.findUnique({
      where: { userId_gameId: { userId: session.user.id, gameId: gameId } }
    });

    const memoryEntry = await db.memory.findFirst({
      where: { userId: session.user.id, gameId: gameId }
    });

    const genreArray = game.genres ? game.genres.split(",").map(g => g.trim()) : ["Unknown"];

    return NextResponse.json({
      id: game.id,
      title: game.title,
      banner: game.coverImageUrl, 
      developer: game.developer,
      releaseYear: game.releaseYear,
      genres: genreArray,
      about: `Experience the epic journey of ${game.title}, released in ${game.releaseYear} by ${game.developer}.`,
      
      status: libraryEntry?.status || "Not in Library",
      playtime: libraryEntry?.hoursLogged ? `${libraryEntry.hoursLogged}h 00m` : "0h 00m",
      
      memoryId: memoryEntry?.id || null,
      memoryText: memoryEntry?.memoryText || "",
      rating: memoryEntry?.rating || null,
      feeling: memoryEntry?.emotion || null,
      replayability: memoryEntry ? (memoryEntry.wouldPlayAgain ? "Yes" : "No") : "-",
      journey: memoryEntry?.journey || null,
      achievements: memoryEntry?.achievements || null,
      screenshots: memoryEntry?.screenshots || null
    });

  } catch (error) {
    console.error("Game Detail API Error:", error);
    return NextResponse.json({ error: "Failed to fetch game details" }, { status: 500 });
  }
}