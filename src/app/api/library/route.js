import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { revalidatePath } from "next/cache";


import { authOptions } from "../../../lib/auth";
import { db } from "../../../lib/db";

// GET: Fetch the logged-in user's library
export async function GET(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const library = await db.library.findMany({
      where: { userId: session.user.id },
      include: { game: true }, 
      orderBy: { updatedAt: 'desc' }
    });

    return NextResponse.json(library);
  } catch (error) {
    console.error("Library GET Error:", error);
    return NextResponse.json({ error: "Failed to fetch library" }, { status: 500 });
  }
}

// POST: Add or update a game in the user's library
export async function POST(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await request.json();
    const { gameId, status, hoursLogged } = body;

    if (!gameId || !status) {
      return NextResponse.json({ error: "Missing gameId or status" }, { status: 400 });
    }

   
    const libraryEntry = await db.library.upsert({
      where: {
        userId_gameId: {
          userId: session.user.id,
          gameId: gameId,
        }
      },
      update: { 
        status: status.toUpperCase(),
        ...(hoursLogged !== undefined && { hoursLogged: hoursLogged })
      },
      create: {
        userId: session.user.id,
        gameId: gameId,
        status: status.toUpperCase(),
        hoursLogged: hoursLogged || 0
      }
    });

   
    revalidatePath("/library");
    revalidatePath("/dashboard");
    revalidatePath(`/game/${gameId}`);

    return NextResponse.json(libraryEntry);
  } catch (error) {
    console.error("Library POST Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}