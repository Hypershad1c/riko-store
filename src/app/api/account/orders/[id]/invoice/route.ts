import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { Role } from "@prisma/client";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { apiError } from "@/lib/http";

const amount = (value: { toString(): string }) => Number(value.toString()).toFixed(2);
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireRole(Role.CLIENT);
    const { id } = await params;
    const order = await prisma.order.findFirst({ where: { id, buyerId: user.id }, include: { items: true } });
    if (!order) throw new Error("NOT_FOUND");
    const pdf = await PDFDocument.create();
    const page = pdf.addPage([595, 842]);
    const font = await pdf.embedFont(StandardFonts.Helvetica);
    const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
    const ink = rgb(0.02, 0.12, 0.27);
    page.drawText("INVOICE", { x: 48, y: 780, size: 24, font: bold, color: ink });
    page.drawText("Cash payment", { x: 48, y: 752, size: 11, font, color: ink });
    page.drawText(`Order: ${order.id}`, { x: 48, y: 718, size: 10, font });
    page.drawText(`Date: ${order.createdAt.toISOString().slice(0, 10)}`, { x: 48, y: 700, size: 10, font });
    page.drawText(`Customer: ${order.buyerName || order.buyerEmail}`.slice(0, 90), { x: 48, y: 682, size: 10, font });
    page.drawText("Service", { x: 48, y: 638, size: 10, font: bold });
    page.drawText("Qty", { x: 380, y: 638, size: 10, font: bold });
    page.drawText("Unit", { x: 425, y: 638, size: 10, font: bold });
    page.drawText("Total", { x: 500, y: 638, size: 10, font: bold });
    let y = 614;
    for (const item of order.items) {
      if (y < 120) { page.drawText("See remaining order items in your account.", { x: 48, y, size: 10, font }); break; }
      page.drawText(item.productName.slice(0, 46), { x: 48, y, size: 9, font });
      page.drawText(String(item.quantity), { x: 385, y, size: 9, font });
      page.drawText(amount(item.unitPrice), { x: 425, y, size: 9, font });
      page.drawText((Number(amount(item.unitPrice)) * item.quantity).toFixed(2), { x: 495, y, size: 9, font });
      y -= 20;
    }
    const summaryY = Math.max(y - 22, 80);
    page.drawText(`Subtotal: ${order.currency} ${amount(order.subtotal)}`, { x: 365, y: summaryY, size: 10, font });
    page.drawText(`Discount: ${order.currency} ${amount(order.discount)}`, { x: 365, y: summaryY - 20, size: 10, font });
    page.drawText(`Total: ${order.currency} ${amount(order.total)}`, { x: 365, y: summaryY - 44, size: 13, font: bold, color: ink });
    page.drawText(`Order status: ${order.status.replaceAll("_", " ")} | Payment: ${order.paid ? "Paid" : "Unpaid"}`, { x: 48, y: 55, size: 9, font, color: ink });
    const bytes = await pdf.save();
    return new Response(Buffer.from(bytes), { headers: { "Content-Type": "application/pdf", "Content-Disposition": `attachment; filename="invoice-${id}.pdf"`, "Cache-Control": "private, no-store" } });
  } catch (error) { return apiError(error); }
}
