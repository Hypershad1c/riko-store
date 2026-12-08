import { Role } from "@prisma/client";
import { requireRole } from "@/lib/auth";
import { sendEmail } from "@/lib/email";
import { apiError } from "@/lib/http";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const actor = await requireRole(Role.ADMIN);
    const body = await request.json();
    const { to, subject, html } = body;
    
    if (!to || !subject || !html) {
      return NextResponse.json({ error: "Missing required fields: to, subject, html" }, { status: 400 });
    }

    const result = await sendEmail(to, subject, html);
    
    return NextResponse.json({ success: true, result });
  } catch (error) {
    return apiError(error);
  }
}
