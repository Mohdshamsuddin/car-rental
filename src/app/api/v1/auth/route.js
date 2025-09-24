import { PrismaClient } from '@prisma/client';
import { NextResponse } from 'next/server';
import { generateToken } from '@/app/util/jwt-access';

const prisma = new PrismaClient();

export async function POST(request) {
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json(
        { message: "Email is required", statusCode: 400 },
        { status: 400 }
      );
    }

    // Find user in database
    const userFromDb = await prisma.user.findUnique({
      where: { email },
    });

    if (!userFromDb) {
      return NextResponse.json(
        { message: "User not found", statusCode: 404 },
        { status: 404 }
      );
    }

    // Generate token
    const tokenPayload = {
      userId: userFromDb.id,
      email: userFromDb.email,
      role: userFromDb.role_id
    };

    const token = await generateToken(tokenPayload);

    return NextResponse.json({
      message: "Login Successful",
      data: token,
      statusCode: 200,
    });
  } catch (error) {
    console.error("Auth error:", error);
    return NextResponse.json(
      { message: "Internal server error", statusCode: 500 },
      { status: 500 }
    );
  }
}
