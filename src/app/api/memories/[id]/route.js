import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth"; 
import { db } from "@/lib/db"; 
import { revalidatePath } from "next/cache";

export async function GET(request, { params }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id: gameId } = await params;

    const memory = await db.memory.findFirst({
      where: { userId: session.user.id, gameId: gameId }
    });

    return NextResponse.json(memory || {});
  } catch (error) {
    console.error("Memory GET Error:", error);
    return NextResponse.json({ error: "Failed to fetch memory" }, { status: 500 });
  }
}

export async function PATCH(request, { params }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id: gameId } = await params;
    const body = await request.json();

    let memory = await db.memory.findFirst({
      where: { userId: session.user.id, gameId: gameId }
    });

    if (memory) {
      memory = await db.memory.update({
        where: { id: memory.id },
        data: {
          rating: body.rating !== undefined ? body.rating : memory.rating,
          memoryText: body.memoryText !== undefined ? body.memoryText : memory.memoryText,
          emotion: body.emotion !== undefined ? body.emotion : memory.emotion,
          wouldPlayAgain: body.wouldPlayAgain !== undefined ? body.wouldPlayAgain : memory.wouldPlayAgain,
        }
      });
    } else {
      memory = await db.memory.create({
        data: {
          userId: session.user.id,
          gameId: gameId,
          experienceType: "PLAYED",
          emotion: body.emotion || "NEUTRAL",
          memoryText: body.memoryText || "",
          rating: body.rating,
          wouldPlayAgain: body.wouldPlayAgain !== undefined ? body.wouldPlayAgain : true
        }
      });
    }

   
    revalidatePath(`/game/${gameId}`);

    return NextResponse.json(memory);
  } catch (error) {
    console.error("Memory PATCH Error:", error);
    return NextResponse.json({ error: "Failed to update memory" }, { status: 500 });
  }
}