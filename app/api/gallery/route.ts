import { galleryData } from "@/data/gallery";
import { prisma } from "@/lib/server/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const rows = await prisma.galleryItem.findMany({
      where: { isActive: true },
      orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }],
    });

    if (rows.length > 0) {
      return Response.json(
        rows.map((item) => ({
          id: item.id,
          type: item.type === "VIDEO" ? "video" : "photo",
          title: item.title,
          titleHi: item.titleHi ?? undefined,
          event: item.event ?? undefined,
          eventHi: item.eventHi ?? undefined,
          src: item.src,
          thumbnail: item.thumbnail,
          alt: item.alt,
          videoProvider: item.videoProvider ?? undefined,
          focalPoint: item.focalPoint ?? undefined,
          aspectRatio: item.aspectRatio ?? undefined,
          displayOrder: item.displayOrder,
          date: item.date ?? undefined,
        }))
      );
    }
  } catch (err) {
    console.warn("[api/gallery] Falling back to static galleryData:", err);
  }

  return Response.json(galleryData);
}
