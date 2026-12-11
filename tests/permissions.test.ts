import { describe, expect, it } from "vitest";
import { hasPermission, rolePermissionMap } from "@/server/auth/permissions";

describe("RBAC permissions", () => {
  it("grants the owner all permissions registered in the seed map", () => {
    expect(rolePermissionMap.owner).toContain("settings.write");
    expect(rolePermissionMap.owner).toContain("audit.read");
  });

  it("does not grant production users finance write access", () => {
    expect(hasPermission(rolePermissionMap.production, "projects.write")).toBe(true);
    expect(hasPermission(rolePermissionMap.production, "finance.write")).toBe(false);
  });
});
