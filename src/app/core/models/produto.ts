export interface Produto {
  id: string;
  descricao: string | null;
  ean: string | null;
  categoria: string | null;
  marca: string | null;
  disponibilidade: string;
}
