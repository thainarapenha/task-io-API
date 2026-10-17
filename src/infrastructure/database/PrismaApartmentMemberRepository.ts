import { PrismaClient } from "@prisma/client";
import { ApartmentMember } from "@/domain/entities/ApartmentMember";
import { ApartmentMemberRepository } from "@/domain/repositories/ApartmentMemberRepository";

export class PrismaApartmentMemberRepository implements ApartmentMemberRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findById(id: string): Promise<ApartmentMember | null> {
    const apartmentMember = await this.prisma.apartmentMember.findUnique({
      where: {
        id,
      },
    });

    if (!apartmentMember) {
      return null;
    }

    return new ApartmentMember({
      id: apartmentMember.id,
      userId: apartmentMember.userId,
      apartmentId: apartmentMember.apartmentId,
      role: apartmentMember.role,
      createdAt: apartmentMember.createdAt,
      updatedAt: apartmentMember.updatedAt,
    });
  }

  async findByUserId(userId: string): Promise<ApartmentMember | null> {
    const apartmentMember = await this.prisma.apartmentMember.findUnique({
      where: {
        userId,
      },
    });

    if (!apartmentMember) {
      return null;
    }

    return new ApartmentMember({
      id: apartmentMember.id,
      userId: apartmentMember.userId,
      apartmentId: apartmentMember.apartmentId,
      role: apartmentMember.role,
      createdAt: apartmentMember.createdAt,
      updatedAt: apartmentMember.updatedAt,
    });
  }

  async findByApartmentId(apartmentId: string): Promise<ApartmentMember[]> {
    const members = await this.prisma.apartmentMember.findMany({
      where: {
        apartmentId,
      },
      orderBy: {
        createdAt: "asc",
      },
    });

    return members.map(
      (member) =>
        new ApartmentMember({
          id: member.id,
          userId: member.userId,
          apartmentId: member.apartmentId,
          role: member.role,
          createdAt: member.createdAt,
          updatedAt: member.updatedAt,
        }),
    );
  }

  async createMember(userId: string, apartmentId: string): Promise<ApartmentMember> {
    const apartmentMember = await this.prisma.apartmentMember.create({
      data: {
        userId,
        apartmentId,
        role: "member",
      },
    });

    return new ApartmentMember({
      id: apartmentMember.id,
      userId: apartmentMember.userId,
      apartmentId: apartmentMember.apartmentId,
      role: apartmentMember.role,
      createdAt: apartmentMember.createdAt,
      updatedAt: apartmentMember.updatedAt,
    });
  }

  async deleteById(id: string): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      const member = await tx.apartmentMember.findUnique({
        where: { id },
        include: {
          user: true,
        },
      });

      await tx.task.updateMany({
        where: {
          responsibleMemberId: id,
          status: {
            in: ["pending", "overdue"],
          },
        },
        data: {
          status: "not_done",
        },
      });

      await tx.task.updateMany({
        where: {
          responsibleMemberId: id,
        },
        data: {
          responsibleMemberId: null,
        },
      });

      await tx.task.updateMany({
        where: {
          createdByMemberId: id,
        },
        data: {
          createdByName: member?.user.name ?? "Membro removido",
          createdByMemberId: null,
        },
      });

      await tx.apartmentMember.delete({
        where: { id },
      });
    });
  }

  async transferAdmin(currentAdminId: string, newAdminId: string): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      await tx.apartmentMember.update({
        where: { id: currentAdminId },
        data: { role: "member" },
      });

      await tx.apartmentMember.update({
        where: { id: newAdminId },
        data: { role: "admin" },
      });
    });
  }
}