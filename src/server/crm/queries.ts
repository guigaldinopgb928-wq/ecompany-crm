import "server-only";

import { prisma } from "@/lib/prisma";

export async function getPipelineBoard(organizationId: string) {
  const pipeline = await prisma.pipeline.findFirst({
    where: { organizationId, isDefault: true },
    include: {
      stages: {
        orderBy: { position: "asc" },
        include: {
          opportunities: {
            where: { deletedAt: null },
            orderBy: { updatedAt: "desc" },
            include: {
              client: true,
              lead: true,
              owner: true
            }
          }
        }
      }
    }
  });

  return pipeline;
}

export async function getRecentClients(organizationId: string) {
  return prisma.client.findMany({
    where: { organizationId, deletedAt: null },
    orderBy: { updatedAt: "desc" },
    include: {
      contacts: {
        where: { isPrimary: true },
        take: 1
      },
      projects: {
        where: { deletedAt: null },
        take: 2
      }
    },
    take: 8
  });
}
