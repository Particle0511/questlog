import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { revalidatePath } from "next/cache";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const teams = await db.esportsTeam.findMany({ 
      where: { userId: session.user.id },
      orderBy: { createdAt: 'desc' }
    });
    
    const players = await db.esportsPlayer.findMany({ 
      where: { userId: session.user.id },
      orderBy: { createdAt: 'desc' }
    });

    const memories = await db.memory.findMany({
      where: { 
        userId: session.user.id,
        experienceType: { not: "PLAYED" } 
      },
      take: 10,
      orderBy: { loggedDate: 'desc' },
      include: { game: true }
    });

    const formattedMemories = memories.map(m => ({
      id: m.id,
      title: m.game?.title || "Tournament Match",
      quote: m.memoryText ? `"${m.memoryText}"` : "",
      image: m.game?.coverImageUrl || "/images/champions.png",
      
      
      emotion: m.emotion,
      character: m.character,
      journey: m.journey,
      achievements: m.achievements,
      screenshots: m.screenshots
    }));

    return NextResponse.json({
      teams: teams || [],
      players: players || [],
      memories: formattedMemories || []
    });

  } catch (error) {
    console.error("Esports GET Error:", error);
    return NextResponse.json({ teams: [], players: [], memories: [] });
  }
}

export async function POST(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await request.json();

    if (body.type === "TEAM") {
      const newTeam = await db.esportsTeam.create({
        data: { userId: session.user.id, initial: body.initial, color: body.color }
      });
      revalidatePath("/esports-hub");
      return NextResponse.json(newTeam, { status: 201 });
    }

    if (body.type === "PLAYER") {
      const colors = ["bg-[#cba6f7]", "bg-[#4a90e2]", "bg-[#0df904]", "bg-[#ff4d4d]", "bg-[#ffd700]"];
      const randomColor = colors[Math.floor(Math.random() * colors.length)];
      
      const newPlayer = await db.esportsPlayer.create({
        data: {
          userId: session.user.id,
          initial: body.name.charAt(0).toUpperCase(),
          name: body.name,
          details: body.details,
          bgColor: randomColor
        }
      });
      revalidatePath("/esports-hub");
      return NextResponse.json(newPlayer, { status: 201 });
    }

    return NextResponse.json({ error: "Invalid type" }, { status: 400 });
  } catch (error) {
    console.error("Esports POST Error:", error);
    return NextResponse.json({ error: "Failed to save data" }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    const type = searchParams.get("type"); 

    if (!id || !type) {
      return NextResponse.json({ error: "Missing parameters" }, { status: 400 });
    }

    if (type === "TEAM") {
      await db.esportsTeam.delete({ where: { id, userId: session.user.id } });
    } else if (type === "PLAYER") {
      await db.esportsPlayer.delete({ where: { id, userId: session.user.id } });
    }

    revalidatePath("/esports-hub");
    
    return NextResponse.json({ success: true, message: "Deleted successfully" });
  } catch (error) {
    console.error("Esports DELETE Error:", error);
    return NextResponse.json({ error: "Failed to delete item" }, { status: 500 });
  }
}