import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";
import { permissions, rolePermissionMap } from "../src/server/auth/permissions.ts";

const prisma = new PrismaClient();

const now = new Date("2026-10-09T12:00:00-03:00");
const addDays = (days: number) => new Date(now.getTime() + days * 24 * 60 * 60 * 1000);

async function main() {
  await prisma.$transaction(async (tx) => {
    await tx.auditLog.deleteMany();
    await tx.automationRun.deleteMany();
    await tx.automation.deleteMany();
    await tx.notification.deleteMany();
    await tx.payment.deleteMany();
    await tx.invoice.deleteMany();
    await tx.recurringCharge.deleteMany();
    await tx.expense.deleteMany();
    await tx.metricSnapshot.deleteMany();
    await tx.campaign.deleteMany();
    await tx.adAccount.deleteMany();
    await tx.changeRequest.deleteMany();
    await tx.approval.deleteMany();
    await tx.taskComment.deleteMany();
    await tx.task.deleteMany();
    await tx.projectPhase.deleteMany();
    await tx.project.deleteMany();
    await tx.contract.deleteMany();
    await tx.proposalItem.deleteMany();
    await tx.proposal.deleteMany();
    await tx.service.deleteMany();
    await tx.attachment.deleteMany();
    await tx.note.deleteMany();
    await tx.activity.deleteMany();
    await tx.opportunity.deleteMany();
    await tx.stage.deleteMany();
    await tx.pipeline.deleteMany();
    await tx.lead.deleteMany();
    await tx.clientPortalAccess.deleteMany();
    await tx.contact.deleteMany();
    await tx.client.deleteMany();
    await tx.integrationConnection.deleteMany();
    await tx.membership.deleteMany();
    await tx.rolePermission.deleteMany();
    await tx.role.deleteMany();
    await tx.permission.deleteMany();
    await tx.user.deleteMany();
    await tx.organization.deleteMany();

    const organization = await tx.organization.create({
      data: {
        name: "eCompany",
        slug: "ecompany",
        legalName: "eCompany Marketing Digital LTDA",
        document: "12.345.678/0001-90",
        timezone: "America/Sao_Paulo",
        currency: "BRL"
      }
    });

    const permissionRecords = await Promise.all(
      permissions.map(([key, name, category]) =>
        tx.permission.create({
          data: { key, name, category }
        })
      )
    );

    const permissionByKey = new Map(permissionRecords.map((item) => [item.key, item]));

    const roles = await Promise.all(
      [
        ["owner", "Diretoria", "Acesso total à operação."],
        ["ops_manager", "Gestão de Operações", "Coordena vendas, projetos e indicadores."],
        ["sales", "Comercial", "Gerencia leads, oportunidades e propostas."],
        ["finance", "Financeiro", "Gerencia cobranças, pagamentos e previsão."],
        ["production", "Produção", "Executa projetos, tarefas e aprovações."]
      ].map(([key, name, description]) =>
        tx.role.create({
          data: {
            organizationId: organization.id,
            key,
            name,
            description,
            system: true
          }
        })
      )
    );

    for (const role of roles) {
      const granted = rolePermissionMap[role.key] ?? [];
      await Promise.all(
        granted.map((permissionKey) => {
          const permission = permissionByKey.get(permissionKey);
          if (!permission) throw new Error(`Permission not found: ${permissionKey}`);
          return tx.rolePermission.create({
            data: {
              roleId: role.id,
              permissionId: permission.id
            }
          });
        })
      );
    }

    const ownerRole = roles.find((role) => role.key === "owner");
    const productionRole = roles.find((role) => role.key === "production");
    if (!ownerRole || !productionRole) throw new Error("Seed roles were not created.");

    const [admin, producer] = await Promise.all([
      tx.user.create({
        data: {
          name: "Ana Ribeiro",
          email: "admin@ecompany.local",
          passwordHash: await hash("Ecompany@123", 12)
        }
      }),
      tx.user.create({
        data: {
          name: "Lucas Prado",
          email: "lucas@ecompany.local",
          passwordHash: await hash("Ecompany@123", 12)
        }
      })
    ]);

    await Promise.all([
      tx.membership.create({
        data: {
          organizationId: organization.id,
          userId: admin.id,
          roleId: ownerRole.id,
          title: "Sócia e Diretora"
        }
      }),
      tx.membership.create({
        data: {
          organizationId: organization.id,
          userId: producer.id,
          roleId: productionRole.id,
          title: "Gestor de Projetos"
        }
      })
    ]);

    const pipeline = await tx.pipeline.create({
      data: {
        organizationId: organization.id,
        name: "Vendas e-commerce",
        isDefault: true
      }
    });

    const stages = await Promise.all(
      [
        ["Lead recebido", 0, 10, "#2563eb"],
        ["Qualificação", 1, 20, "#0ea5e9"],
        ["Reunião", 2, 40, "#14b8a6"],
        ["Diagnóstico", 3, 55, "#6366f1"],
        ["Proposta", 4, 70, "#f59e0b"],
        ["Negociação", 5, 85, "#f97316"],
        ["Ganho", 6, 100, "#16a34a"],
        ["Perdido", 7, 0, "#64748b"]
      ].map(([name, position, probability, color]) =>
        tx.stage.create({
          data: {
            organizationId: organization.id,
            pipelineId: pipeline.id,
            name: String(name),
            position: Number(position),
            probability: Number(probability),
            color: String(color),
            isWon: name === "Ganho",
            isLost: name === "Perdido"
          }
        })
      )
    );

    const stageByName = new Map(stages.map((stage) => [stage.name, stage]));

    const [clientA, clientB] = await Promise.all([
      tx.client.create({
        data: {
          organizationId: organization.id,
          ownerId: admin.id,
          name: "Aurora Casa & Decor",
          legalName: "Aurora Casa Comercio de Decoracao LTDA",
          document: "45.234.678/0001-22",
          segment: "Casa e decoração",
          status: "active",
          source: "Indicação",
          website: "https://auroracasa.example",
          notes: "Conta recorrente com loja Shopify e gestão de tráfego."
        }
      }),
      tx.client.create({
        data: {
          organizationId: organization.id,
          ownerId: admin.id,
          name: "Bento Fit",
          legalName: "Bento Fit Alimentos Saudaveis LTDA",
          document: "32.145.987/0001-08",
          segment: "Alimentos",
          status: "onboarding",
          source: "Instagram Ads",
          website: "https://bentofit.example"
        }
      })
    ]);

    await Promise.all([
      tx.contact.create({
        data: {
          organizationId: organization.id,
          clientId: clientA.id,
          name: "Marina Costa",
          email: "marina@auroracasa.example",
          phone: "+55 21 99999-0101",
          role: "Fundadora",
          isPrimary: true,
          lgpdOptIn: true,
          optInSource: "Contrato"
        }
      }),
      tx.contact.create({
        data: {
          organizationId: organization.id,
          clientId: clientB.id,
          name: "Rafael Bento",
          email: "rafael@bentofit.example",
          phone: "+55 11 98888-0202",
          role: "CEO",
          isPrimary: true,
          lgpdOptIn: true,
          optInSource: "Formulário"
        }
      })
    ]);

    const [leadA, leadB, leadC] = await Promise.all([
      tx.lead.create({
        data: {
          organizationId: organization.id,
          ownerId: admin.id,
          name: "Patricia Lima",
          companyName: "Mavie Joias",
          email: "patricia@maviejoias.example",
          phone: "+55 31 97777-0303",
          source: "Google Ads",
          score: 82,
          status: "qualified",
          expectedBudget: 28000,
          nextActionAt: addDays(1)
        }
      }),
      tx.lead.create({
        data: {
          organizationId: organization.id,
          ownerId: admin.id,
          name: "Eduardo Salles",
          companyName: "Drop Sports",
          email: "eduardo@dropsports.example",
          source: "LinkedIn",
          score: 64,
          status: "meeting",
          expectedBudget: 18000,
          nextActionAt: addDays(3)
        }
      }),
      tx.lead.create({
        data: {
          organizationId: organization.id,
          ownerId: producer.id,
          name: "Camila Rocha",
          companyName: "Flor de Cacau",
          email: "camila@flordecacau.example",
          source: "Indicação",
          score: 91,
          status: "proposal",
          expectedBudget: 42000,
          nextActionAt: addDays(2)
        }
      })
    ]);

    const opportunities = await Promise.all([
      tx.opportunity.create({
        data: {
          organizationId: organization.id,
          leadId: leadA.id,
          pipelineId: pipeline.id,
          stageId: stageByName.get("Diagnóstico")!.id,
          ownerId: admin.id,
          title: "Loja Shopify premium para Mavie Joias",
          amount: 28000,
          status: "open",
          probability: 55,
          forecastCloseAt: addDays(10)
        }
      }),
      tx.opportunity.create({
        data: {
          organizationId: organization.id,
          leadId: leadB.id,
          pipelineId: pipeline.id,
          stageId: stageByName.get("Reunião")!.id,
          ownerId: admin.id,
          title: "Diagnóstico e migração e-commerce Drop Sports",
          amount: 18000,
          status: "open",
          probability: 40,
          forecastCloseAt: addDays(14)
        }
      }),
      tx.opportunity.create({
        data: {
          organizationId: organization.id,
          leadId: leadC.id,
          pipelineId: pipeline.id,
          stageId: stageByName.get("Proposta")!.id,
          ownerId: producer.id,
          title: "E-commerce completo Flor de Cacau",
          amount: 42000,
          status: "open",
          probability: 70,
          forecastCloseAt: addDays(7)
        }
      }),
      tx.opportunity.create({
        data: {
          organizationId: organization.id,
          clientId: clientA.id,
          pipelineId: pipeline.id,
          stageId: stageByName.get("Ganho")!.id,
          ownerId: admin.id,
          title: "Retainer CRO e mídia Aurora",
          amount: 144000,
          status: "won",
          probability: 100,
          closedAt: addDays(-12)
        }
      })
    ]);

    const services = await Promise.all([
      tx.service.create({
        data: {
          organizationId: organization.id,
          name: "Loja virtual premium",
          category: "E-commerce",
          description: "Estratégia, UX/UI, implementação, SEO técnico e lançamento.",
          unitPrice: 32000,
          recurringPrice: 0
        }
      }),
      tx.service.create({
        data: {
          organizationId: organization.id,
          name: "Gestão de tráfego pago",
          category: "Mídia",
          description: "Operação mensal Meta Ads e Google Ads com relatórios.",
          unitPrice: 0,
          recurringPrice: 8500
        }
      }),
      tx.service.create({
        data: {
          organizationId: organization.id,
          name: "CRO e analytics",
          category: "Performance",
          description: "Otimização de conversão, eventos e dashboards.",
          unitPrice: 12000,
          recurringPrice: 4500
        }
      })
    ]);

    const proposal = await tx.proposal.create({
      data: {
        organizationId: organization.id,
        clientId: clientB.id,
        opportunityId: opportunities[2].id,
        ownerId: admin.id,
        title: "Implantação e-commerce Bento Fit",
        number: "PROP-2026-001",
        version: 1,
        status: "sent",
        validUntil: addDays(12),
        subtotal: 40500,
        discount: 1500,
        total: 39000
      }
    });

    await Promise.all([
      tx.proposalItem.create({
        data: {
          organizationId: organization.id,
          proposalId: proposal.id,
          serviceId: services[0].id,
          description: "Loja virtual premium com lançamento assistido",
          quantity: 1,
          unitPrice: 32000,
          total: 32000,
          position: 1
        }
      }),
      tx.proposalItem.create({
        data: {
          organizationId: organization.id,
          proposalId: proposal.id,
          serviceId: services[2].id,
          description: "Setup de analytics, pixels e eventos de conversão",
          quantity: 1,
          unitPrice: 8500,
          total: 8500,
          position: 2
        }
      })
    ]);

    const contract = await tx.contract.create({
      data: {
        organizationId: organization.id,
        clientId: clientA.id,
        title: "Contrato recorrente Aurora Casa & Decor",
        number: "CTR-2026-014",
        status: "active",
        startsAt: addDays(-60),
        renewalDate: addDays(305),
        monthlyValue: 12000,
        setupValue: 18000,
        signedAt: addDays(-62),
        terms: "Gestão mensal de mídia, CRO e suporte evolutivo."
      }
    });

    const project = await tx.project.create({
      data: {
        organizationId: organization.id,
        clientId: clientA.id,
        contractId: contract.id,
        ownerId: producer.id,
        name: "Redesign e CRO Aurora Casa",
        serviceType: "E-commerce",
        status: "execution",
        kickoffAt: addDays(-21),
        launchAt: addDays(24),
        budget: 24000,
        scope: "Home, PDP, checkout tracking, SEO técnico e experimentos de conversão.",
        progress: 58
      }
    });

    const phases = await Promise.all(
      [
        ["Briefing", 1, "done", addDays(-18)],
        ["UX/UI", 2, "doing", addDays(5)],
        ["Desenvolvimento", 3, "todo", addDays(14)],
        ["Homologação", 4, "todo", addDays(20)],
        ["Lançamento", 5, "todo", addDays(24)]
      ].map(([name, position, status, dueAt]) =>
        tx.projectPhase.create({
          data: {
            organizationId: organization.id,
            projectId: project.id,
            name: String(name),
            position: Number(position),
            status: String(status),
            dueAt: dueAt as Date,
            completedAt: status === "done" ? addDays(-12) : null
          }
        })
      )
    );

    await Promise.all([
      tx.task.create({
        data: {
          organizationId: organization.id,
          projectId: project.id,
          phaseId: phases[1].id,
          assigneeId: producer.id,
          creatorId: admin.id,
          title: "Validar wireframes de PDP",
          description: "Conferir variações mobile e desktop antes da apresentação.",
          status: "doing",
          priority: "high",
          dueAt: addDays(2),
          estimatedMinutes: 240,
          actualMinutes: 120
        }
      }),
      tx.task.create({
        data: {
          organizationId: organization.id,
          projectId: project.id,
          phaseId: phases[2].id,
          assigneeId: producer.id,
          creatorId: admin.id,
          title: "Mapear eventos de conversão",
          status: "todo",
          priority: "medium",
          dueAt: addDays(7),
          estimatedMinutes: 180
        }
      })
    ]);

    await tx.approval.create({
      data: {
        organizationId: organization.id,
        clientId: clientA.id,
        projectId: project.id,
        requestedById: producer.id,
        title: "Aprovação da nova página de produto",
        status: "pending",
        dueAt: addDays(4)
      }
    });

    await tx.changeRequest.create({
      data: {
        organizationId: organization.id,
        clientId: clientA.id,
        projectId: project.id,
        requestedById: admin.id,
        title: "Adicionar vitrine de kits promocionais",
        description: "Cliente solicitou uma seção adicional para kits com desconto.",
        impact: "Aumenta o escopo em 12 horas e altera lançamento em 2 dias.",
        status: "review"
      }
    });

    const adAccount = await tx.adAccount.create({
      data: {
        organizationId: organization.id,
        clientId: clientA.id,
        platform: "Meta Ads",
        name: "Aurora Casa - Meta",
        status: "manual"
      }
    });

    const campaign = await tx.campaign.create({
      data: {
        organizationId: organization.id,
        clientId: clientA.id,
        adAccountId: adAccount.id,
        name: "Catálogo Primavera",
        platform: "Meta Ads",
        status: "active",
        budget: 22000,
        startsAt: addDays(-10),
        endsAt: addDays(20)
      }
    });

    await tx.metricSnapshot.create({
      data: {
        organizationId: organization.id,
        campaignId: campaign.id,
        source: "manual",
        periodStart: addDays(-7),
        periodEnd: now,
        spend: 7400,
        impressions: 188000,
        clicks: 6420,
        leads: 316,
        purchases: 74,
        revenue: 54800,
        cpc: 1.15,
        cpl: 23.42,
        cpa: 100,
        ctr: 0.0341,
        roas: 7.4
      }
    });

    const recurringCharge = await tx.recurringCharge.create({
      data: {
        organizationId: organization.id,
        clientId: clientA.id,
        contractId: contract.id,
        amount: 12000,
        interval: "monthly",
        dayOfMonth: 5,
        status: "active",
        nextRunAt: addDays(26)
      }
    });

    const [paidInvoice, overdueInvoice] = await Promise.all([
      tx.invoice.create({
        data: {
          organizationId: organization.id,
          clientId: clientA.id,
          contractId: contract.id,
          recurringChargeId: recurringCharge.id,
          number: "FAT-2026-010",
          status: "paid",
          competence: "2026-09",
          dueDate: addDays(-34),
          paidAt: addDays(-31),
          amount: 12000
        }
      }),
      tx.invoice.create({
        data: {
          organizationId: organization.id,
          clientId: clientB.id,
          number: "FAT-2026-011",
          status: "overdue",
          competence: "2026-10",
          dueDate: addDays(-4),
          amount: 8500
        }
      })
    ]);

    await tx.payment.create({
      data: {
        organizationId: organization.id,
        invoiceId: paidInvoice.id,
        amount: 12000,
        method: "PIX",
        status: "confirmed",
        paidAt: paidInvoice.paidAt
      }
    });

    await tx.expense.create({
      data: {
        organizationId: organization.id,
        projectId: project.id,
        category: "Produção",
        description: "Freelancer UX para sprint Aurora",
        amount: 3200,
        dueDate: addDays(6),
        status: "open"
      }
    });

    await Promise.all(
      [
        ["Meta Ads", "not_configured", ["ads_read", "business_management"]],
        ["Google Ads", "not_configured", ["https://www.googleapis.com/auth/adwords"]],
        ["Gmail", "not_configured", ["gmail.modify"]],
        ["WhatsApp Business Platform", "not_configured", ["messages"]]
      ].map(([provider, status, scopes]) =>
        tx.integrationConnection.create({
          data: {
            organizationId: organization.id,
            connectedById: admin.id,
            provider: String(provider),
            status: String(status),
            scopesJson: JSON.stringify(scopes),
            configJson: JSON.stringify({ productionCredentialsRequired: true })
          }
        })
      )
    );

    await tx.automation.create({
      data: {
        organizationId: organization.id,
        createdById: admin.id,
        name: "Alertar atraso de cobrança",
        event: "invoice.overdue",
        action: "notification.create",
        status: "paused",
        configJson: JSON.stringify({
          dedupeWindowHours: 24,
          requiresHumanReview: true
        })
      }
    });

    await tx.clientPortalAccess.create({
      data: {
        organizationId: organization.id,
        clientId: clientA.id,
        email: "marina@auroracasa.example",
        tokenHash: await hash("portal-demo-token", 12),
        status: "active",
        expiresAt: addDays(90)
      }
    });

    await tx.activity.create({
      data: {
        organizationId: organization.id,
        userId: admin.id,
        leadId: leadA.id,
        opportunityId: opportunities[0].id,
        type: "meeting",
        title: "Reunião de diagnóstico Mavie Joias",
        dueAt: addDays(1)
      }
    });

    await tx.auditLog.create({
      data: {
        organizationId: organization.id,
        actorId: admin.id,
        action: "seed.completed",
        entityType: "Organization",
        entityId: organization.id,
        metadataJson: JSON.stringify({
          phase: 1,
          generatedAt: now.toISOString()
        })
      }
    });
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
    console.log("Seed concluido. Login: admin@ecompany.local / Ecompany@123");
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
