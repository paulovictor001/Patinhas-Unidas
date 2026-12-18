interface ViaCepResponse {
  logradouro?: string;
  bairro?: string;
  localidade?: string;
  cidade?: string;
  uf?: string;
  erro?: boolean | string;
}

/** Formata os dígitos do CEP no padrão 00000-000, limitando a 8 dígitos. */
export function formatCep(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 8);
  return digits.length > 5 ? `${digits.slice(0, 5)}-${digits.slice(5)}` : digits;
}

export interface ViaCepAddress {
  logradouro: string;
  bairro: string;
  cidade: string;
  uf: string;
}

export async function lookupViaCep(cep: string): Promise<ViaCepAddress | null> {
  const digits = cep.replace(/\D/g, "");
  if (digits.length !== 8) return null;

  const response = await fetch(`https://viacep.com.br/ws/${digits}/json/`, {
    headers: { Accept: "application/json" },
  });
  if (!response.ok) throw new Error("Não foi possível consultar o ViaCEP agora.");

  const result = (await response.json()) as ViaCepResponse;
  if (result.erro === true || result.erro === "true") return null;
  return {
    logradouro: result.logradouro ?? "",
    bairro: result.bairro ?? "",
    cidade: result.localidade ?? result.cidade ?? "",
    uf: result.uf ?? "",
  };
}
