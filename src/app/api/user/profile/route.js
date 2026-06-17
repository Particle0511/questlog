import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth"; 
import { db } from "@/lib/db"; 

// GET: Fetch current user profile & Dynamic Stats
export async function GET(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const userId = session.user.id;

    //  Fetch User Data 
    const user = await db.user.findUnique({
      where: { id: userId },
      select: {
        username: true,
        email: true,
        bio: true,
        theme: true,
        accentColor: true,
        gamingSince: true,
        createdAt: true, 
        avatarUrl: true
      }
    });

    //  Fetch Library & Memories for dynamic stats calculation
    const library = await db.library.findMany({
      where: { userId },
      include: { game: true }
    });

    const memories = await db.memory.findMany({
      where: { userId }
    });

    //  the Legacy Stats
    const totalHours = library.reduce((sum, g) => sum + (g.hoursLogged || 0), 0);
    const gamesFinished = library.filter(g => g.status === 'COMPLETED').length;
    const achievementsCount = memories.length;

    // Quest Score Formula: (Completed Games * 100) + (Memories * 50) + (Hours * 10)
    const questScore = (gamesFinished * 100) + (achievementsCount * 50) + (totalHours * 10);

    // Determine Favorite Game (Game with the highest rating in memories, fallback to most played)
    let favoriteGame = { title: "No Games Logged", image: "/images/timeline-bg.png", developer: "N/A" };
    
    if (memories.length > 0) {
      const highestRatedMemory = [...memories].sort((a, b) => (b.rating || 0) - (a.rating || 0))[0];
      const matchedGame = await db.game.findUnique({ where: { id: highestRatedMemory.gameId } });
      if (matchedGame) {
        favoriteGame = {
          title: matchedGame.title,
          image: matchedGame.coverImageUrl,
          developer: matchedGame.developer || "Unknown Developer"
        };
      }
    } else if (library.length > 0) {
      const mostPlayed = [...library].sort((a, b) => (b.hoursLogged || 0) - (a.hoursLogged || 0))[0];
      if (mostPlayed.game) {
         favoriteGame = {
           title: mostPlayed.game.title,
           image: mostPlayed.game.coverImageUrl,
           developer: mostPlayed.game.developer || "Unknown Developer"
         };
      }
    }

   
    let sinceYear;
    if (user.gamingSince && new Date(user.gamingSince).getFullYear() !== 1970) {
      sinceYear = new Date(user.gamingSince).getFullYear();
    } else if (user.createdAt) {
      sinceYear = new Date(user.createdAt).getFullYear();
    } else {
      sinceYear = new Date().getFullYear();
    }

    
    return NextResponse.json({
      ...user,
      stats: {
        gamingSince: sinceYear,
        questScore: questScore.toLocaleString(),
        achievements: achievementsCount,
        totalHours: `${totalHours}H`,
        favoriteGame
      }
    });

  } catch (error) {
    console.error("Profile GET Error:", error);
    return NextResponse.json({ error: "Failed to load profile" }, { status: 500 });
  }
}


export async function PATCH(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await request.json();
    const { username, bio, theme, accentColor } = body;

    if (username) {
      const existingUser = await db.user.findUnique({ where: { username } });
      if (existingUser && existingUser.id !== session.user.id) {
         return NextResponse.json({ error: "Username is already taken" }, { status: 400 });
      }
    }

    const updatedUser = await db.user.update({
      where: { id: session.user.id },
      data: {
        username: username !== undefined ? username : undefined,
        bio: bio !== undefined ? bio : undefined,
        theme: theme !== undefined ? theme : undefined,
        accentColor: accentColor !== undefined ? accentColor : undefined,
      }
    });

    return NextResponse.json(updatedUser);
  } catch (error) {
    console.error("Profile PATCH Error:", error);
    return NextResponse.json({ error: "Failed to update profile" }, { status: 500 });
  }
}

export const PUT = PATCH;