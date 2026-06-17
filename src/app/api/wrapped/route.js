import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const userId = session.user.id;

    // Fetch the user's entire library and memories
    const library = await db.library.findMany({
      where: { userId },
      include: { game: true }
    });

    const memories = await db.memory.findMany({
      where: { userId }
    });

    const totalHours = library.reduce((sum, g) => sum + (g.hoursLogged || 0), 0);
    const gamesFinished = library.filter(g => g.status === 'COMPLETED').length;
    const achievements = memories.length;

    const genreCounts = {};
    library.forEach(l => {
      if (l.game?.genres) {
        const genres = l.game.genres.split(",").map(g => g.trim());
        genres.forEach(g => { genreCounts[g] = (genreCounts[g] || 0) + 1; });
      }
    });
    const newGenresCount = Object.keys(genreCounts).length;
    const topGenre = Object.keys(genreCounts).sort((a, b) => genreCounts[b] - genreCounts[a])[0] || "NONE";


    const currentMonth = new Date().getMonth(); 
    const isDecember = currentMonth === 11;
    
    const isHardcore = totalHours >= 10 && gamesFinished >= 10 && newGenresCount >= 10 && achievements >= 10;


    if (!isDecember && !isHardcore) {
      return NextResponse.json({ isEligible: false, locked: true });
    }

    
    let topGame = { title: "No games played", image: "/images/wrapped.png" };
    if (library.length > 0) {
      const sortedLibrary = [...library].sort((a, b) => (b.hoursLogged || 0) - (a.hoursLogged || 0));
      topGame = {
        title: sortedLibrary[0].game?.title || "Unknown Game",
        image: sortedLibrary[0].game?.coverImageUrl || "/images/wrapped.png"
      };
    }

    
    const monthCounts = {};
    library.forEach(l => {
      if (l.updatedAt) {
        const month = new Date(l.updatedAt).toLocaleString('default', { month: 'short' }).toUpperCase();
        monthCounts[month] = (monthCounts[month] || 0) + 1;
      }
    });
    const mostPlayedMonth = Object.keys(monthCounts).sort((a, b) => monthCounts[b] - monthCounts[a])[0] || "NONE";

   
    const feelingCounts = {};
    memories.forEach(m => {
      if (m.emotion) feelingCounts[m.emotion] = (feelingCounts[m.emotion] || 0) + 1;
    });
    const commonFeeling = Object.keys(feelingCounts).sort((a, b) => feelingCounts[b] - feelingCounts[a])[0] || "NEUTRAL";

   
    let archetype = { 
      name: "THE EXPLORER", 
      description: `"You ventured into unknown worlds and carved your own path. No map required."` 
    };
    if (topGenre.toUpperCase() === "HORROR") {
      archetype = { name: "THE SURVIVOR", description: `"You thrive in the dark. High difficulty, scarce resources, and impossible odds don't scare you—they invite you."` };
    } else if (topGenre.toUpperCase() === "RPG") {
      archetype = { name: "THE STORYTELLER", description: `"You lived a thousand lives. Every dialogue choice, every side quest, every character mattered to you."` };
    } else if (topGenre.toUpperCase() === "ACTION" || topGenre.toUpperCase() === "SHOOTER") {
      archetype = { name: "THE ADRENALINE JUNKIE", description: `"Fast reflexes. No hesitation. You faced the chaos head-on and left nothing but destruction in your wake."` };
    } else if (topGenre.toUpperCase() === "STRATEGY" || topGenre.toUpperCase() === "PUZZLE") {
      archetype = { name: "THE TACTICIAN", description: `"Always three steps ahead. You didn't just beat the games; you outsmarted them."` };
    }

    
    return NextResponse.json({
      isEligible: true,
      locked: false,
      year: new Date().getFullYear().toString(),
      totalHours,
      gamesFinished,
      achievements,
      topGame,
      newGenresCount,
      topGenre: topGenre.toUpperCase(),
      mostPlayedMonth,
      commonFeeling: commonFeeling.toUpperCase(),
      archetype
    });

  } catch (error) {
    console.error("Wrapped API Error:", error);
    return NextResponse.json({ error: "Failed to generate Wrapped data" }, { status: 500 });
  }
}