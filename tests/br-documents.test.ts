import { describe, expect, it } from "vitest";
import {
  isValidBrazilianDocument,
  isValidCnpj,
  isValidCpf
} from "@/server/validation/br-documents";

describe("Brazilian document validation", () => {
  it("validates CPF numbers with check digits", () => {
    expect(isValidCpf("529.982.247-25")).toBe(true);
    expect(isValidCpf("111.111.111-11")).toBe(false);
    expect(isValidCpf("529.982.247-24")).toBe(false);
  });

  it("validates CNPJ numbers with check digits", () => {
    expect(isValidCnpj("04.252.011/0001-10")).toBe(true);
    expect(isValidCnpj("00.000.000/0000-00")).toBe(false);
    expect(isValidCnpj("04.252.011/0001-11")).toBe(false);
  });

  it("routes CPF and CNPJ through a single document validator", () => {
    expect(isValidBrazilianDocument("52998224725")).toBe(true);
    expect(isValidBrazilianDocument("04252011000110")).toBe(true);
  });
});
