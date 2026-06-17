import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth"; 
import { db } from "@/lib/db"; 

export async function GET(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const userId = session.user.id;

    
    const [library, totalMemories, recentGameMemories, recentEsportsMemories] = await Promise.all([
      db.library.findMany({
        where: { userId },
        include: { game: true }
      }),
      db.memory.count({ where: { userId } }),
      db.memory.findMany({
        where: { userId, experienceType: "PLAYED" },
        orderBy: { loggedDate: 'desc' },
        take: 4,
        include: { game: true }
      }),
      db.memory.findMany({
        where: { userId, experienceType: { not: "PLAYED" } },
        orderBy: { loggedDate: 'desc' },
        take: 4,
        include: { game: true }
      })
    ]);

    
    const totalGames = library.length;
    const completedGames = library.filter(g => g.status === 'COMPLETED').length;
    const totalHours = library.reduce((sum, g) => sum + g.hoursLogged, 0);

   
    const formattedGameActivity = recentGameMemories.map(m => ({
      id: m.gameId,
      type: "GAME",
      image: m.game?.coverImageUrl || "/images/placeholder.jpg",
      title: m.game?.title || "Unknown Game",
      subtext: `Logged a feeling: ${m.emotion}`,
      time: new Date(m.loggedDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    }));

  
    const formattedEsportsActivity = recentEsportsMemories.map(m => ({
      id: m.id, 
      type: "ESPORTS",
      image: m.game?.coverImageUrl || "/images/placeholder.jpg",
      title: m.game?.title || "Tournament Match",
      subtext: `Vibe: ${m.emotion} • ${m.character || ""}`,
      time: new Date(m.loggedDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    }));

    
    let playingGames = library
      .filter(l => l.status === 'PLAYING')
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
      .slice(0, 4);

    if (playingGames.length === 0) {
      playingGames = library
        .filter(l => l.status !== 'COMPLETED')
        .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
        .slice(0, 4);
    }

    const formattedContinuePlaying = playingGames.map(l => ({
      id: l.gameId,
      image: l.game?.coverImageUrl || "/images/placeholder.jpg",
      title: l.game?.title || "Unknown Game",
      progress: `${l.hoursLogged} hours logged`
    }));

    return NextResponse.json({
      stats: {
        gamesPlayed: totalGames,
        completed: completedGames,
        hoursLogged: totalHours,
        achievements: totalMemories 
      },
      recentGameActivity: formattedGameActivity,
      recentEsportsActivity: formattedEsportsActivity,
      library: library
    });
  } catch (error) {
    console.error("Dashboard Stats Error:", error);
    return NextResponse.json({ error: "Failed to load stats" }, { status: 500 });
  }
}