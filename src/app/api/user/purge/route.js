import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth"; 
import { db } from "@/lib/db"; 


export async function DELETE(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const userId = session.user.id;

    // Execute a cascading purge of the user's gaming data
    await db.$transaction([
      db.memory.deleteMany({ where: { userId } }),
      db.library.deleteMany({ where: { userId } }),
      db.esportsTeam.deleteMany({ where: { userId } }),
      db.esportsPlayer.deleteMany({ where: { userId } })
    ]);

    return NextResponse.json({ success: true, message: "Database wiped successfully." });
  } catch (error) {
    console.error("Database Purge Error:", error);
    return NextResponse.json({ error: "Failed to purge database" }, { status: 500 });
  }
}