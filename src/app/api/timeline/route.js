import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth"; // Upgraded to alias
import { db } from "@/lib/db"; // Upgraded to alias

export async function GET(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  
    const timeline = await db.memory.findMany({
      where: { userId: session.user.id },
      include: {
        game: {
          select: { title: true, coverImageUrl: true } 
        }
      },
      orderBy: { loggedDate: 'desc' }
    });

   
    const groupedTimeline = timeline.reduce((acc, memory) => {
      const year = new Date(memory.loggedDate).getFullYear();
      if (!acc[year]) acc[year] = [];
      acc[year].push(memory);
      return acc;
    }, {});

    return NextResponse.json({ 
      grouped: groupedTimeline, 
      flat: timeline 
    });
  } catch (error) {
    console.error("Timeline GET Error:", error);
    return NextResponse.json({ error: "Failed to generate timeline" }, { status: 500 });
  }
}