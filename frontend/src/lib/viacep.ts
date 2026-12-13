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

  const result = (await response.json()) as ViaCepAddress & { erro?: boolean };
  if (result.erro) return null;
  return {
    logradouro: result.logradouro ?? "",
    bairro: result.bairro ?? "",
    cidade: result.cidade ?? "",
    uf: result.uf ?? "",
  };
}
