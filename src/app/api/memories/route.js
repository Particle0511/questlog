import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { revalidatePath } from "next/cache";
import { authOptions } from "@/lib/auth"; 
import { db } from "@/lib/db"; 

export async function GET(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const memories = await db.memory.findMany({
      where: { 
        userId: session.user.id,
        experienceType: "PLAYED"
      },
      include: { 
        game: {
          select: { title: true, coverImageUrl: true } 
        } 
      },
      orderBy: { loggedDate: 'desc' } 
    });

    return NextResponse.json(memories);
  } catch (error) {
    console.error("Memories GET Error:", error);
    return NextResponse.json({ error: "Failed to fetch memories" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await request.json();
    const { 
      gameId, gameTitle, experienceType, emotion, memoryText, 
      character, wouldPlayAgain, rating,
      journey, achievements, screenshots 
    } = body;

    let finalGameId = gameId;

    // AUTO-CREATE CUSTOM GAME IF IT DOESN'T EXIST 
    if (!finalGameId && gameTitle) {
      let existingGame = await db.game.findFirst({ 
        where: { title: { equals: gameTitle, mode: 'insensitive' } } 
      });
      
      if (existingGame) {
        finalGameId = existingGame.id;
      } else {
        const newGame = await db.game.create({
          data: {
            title: gameTitle,
            releaseYear: new Date().getFullYear(),
            developer: "Custom Log",
            genres: experienceType === "ESPORTS" ? "Esports" : "Custom",
            coverImageUrl: "/images/champions.png" 
          }
        });
        finalGameId = newGame.id;
      }
    }

    if (!finalGameId || !experienceType || !emotion || !memoryText) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const newMemory = await db.memory.create({
      data: {
        userId: session.user.id,
        gameId: finalGameId,
        experienceType: experienceType.toUpperCase(),
        emotion: emotion.toUpperCase(),
        memoryText,
        character,
        wouldPlayAgain: wouldPlayAgain ?? true,
        rating: rating ? parseFloat(rating) : null,
        journey: journey || null,
        achievements: achievements || null,
        screenshots: screenshots || null
      }
    });

    
    revalidatePath("/memory-vault");
    revalidatePath("/dashboard");
    revalidatePath("/timeline");
    revalidatePath("/esports-hub");
    revalidatePath(`/game/${finalGameId}`);

    return NextResponse.json(newMemory, { status: 201 });
  } catch (error) {
    console.error("Memories POST Error:", error);
    return NextResponse.json({ error: "Failed to save memory" }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) return NextResponse.json({ error: "Memory ID missing" }, { status: 400 });

    await db.memory.delete({
      where: { id: id, userId: session.user.id }
    });

    
    revalidatePath("/memory-vault");
    revalidatePath("/dashboard");
    revalidatePath("/timeline");
    revalidatePath("/esports-hub");

    return NextResponse.json({ success: true, message: "Memory permanently erased." });
  } catch (error) {
    console.error("Memories DELETE Error:", error);
    return NextResponse.json({ error: "Failed to delete memory" }, { status: 500 });
  }
}