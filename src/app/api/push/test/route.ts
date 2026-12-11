 import { Role } from "@prisma/client";
 import { requireRole } from "@/lib/auth";
 import { apiError } from "@/lib/http";
 import { sendPushToUsers, staffUserIds } from "@/lib/push";
 import { NextRequest, NextResponse } from "next/server";
 
 export async function POST(request: NextRequest) {
   try {
     const actor = await requireRole(Role.ADMIN);
     const { sendToStaff = true } = await request.json();
     
     let userIds: string[];
     if (sendToStaff) {
       userIds = await staffUserIds();
     } else {
       userIds = [actor.id];
     }
     
     if (!userIds.length) {
       return NextResponse.json({ error: "No recipients found" }, { status: 404 });
     }
     
     const result = await sendPushToUsers(userIds, {
       title: "Test Push",
       body: "If you see this push notifications work!",
       url: "/dashboard",
       tag: "test-push"
     });
     
     return NextResponse.json({ success: true, result });
   } catch (error) {
     return apiError(error);
   }
 }
