import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db"; // 

export async function POST(req) {
  try {
    const { email, password, username } = await req.json();

    if (!email || !password) {
      return NextResponse.json({ message: "Missing fields" }, { status: 400 });
    }

    //  Check if user already exists
    const existingUser = await db.user.findUnique({ where: { email } });
    if (existingUser) {
      return NextResponse.json({ message: "Email already in use" }, { status: 400 });
    }

    //  Hash the password 
    const hashedPassword = await bcrypt.hash(password, 10);

    //  Create the user in the database
    const newUser = await db.user.create({
      data: {
        email,
        username: username || email.split('@')[0], // Fallback username
        password: hashedPassword,
      },
    });

    return NextResponse.json({ message: "User created!" }, { status: 201 });
  } catch (error) {
    console.error("Registration Error:", error);
    return NextResponse.json({ message: "Something went wrong" }, { status: 500 });
  }
}