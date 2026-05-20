import { ItemCarrinho } from './item-carrinho';

export interface VendaSimulada {
  id: string;
  itens: ItemCarrinho[];
  total: number;
  criadaEm: Date;
}
