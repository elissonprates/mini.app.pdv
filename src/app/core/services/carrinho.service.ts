import { Injectable, computed, signal } from '@angular/core';
import { ItemCarrinho } from '../models/item-carrinho';
import { Produto } from '../models/produto';

@Injectable({ providedIn: 'root' })
export class CarrinhoService {
  private readonly itensSignal = signal<ItemCarrinho[]>([]);

  readonly itens = this.itensSignal.asReadonly();
  readonly totalItens = computed(() => this.itensSignal().reduce((total, item) => total + item.quantidade, 0));
  readonly total = computed(() =>
    this.itensSignal().reduce((total, item) => total + item.quantidade * item.precoUnitario, 0),
  );
  readonly vazio = computed(() => this.itensSignal().length === 0);

  adicionar(produto: Produto): void {
    if (produto.disponibilidade === 'Indisponivel') return;

    const precoUnitario = this.precoDemonstrativo(produto);
    const atual = this.itensSignal();
    const existente = atual.find(item => item.produto.id === produto.id);

    if (existente) {
      this.itensSignal.set(
        atual.map(item =>
          item.produto.id === produto.id ? { ...item, quantidade: item.quantidade + 1 } : item,
        ),
      );
      return;
    }

    this.itensSignal.set([...atual, { produto, quantidade: 1, precoUnitario }]);
  }

  alterarQuantidade(produtoId: string, quantidade: number): void {
    if (quantidade <= 0) {
      this.remover(produtoId);
      return;
    }

    this.itensSignal.set(
      this.itensSignal().map(item => (item.produto.id === produtoId ? { ...item, quantidade } : item)),
    );
  }

  remover(produtoId: string): void {
    this.itensSignal.set(this.itensSignal().filter(item => item.produto.id !== produtoId));
  }

  limpar(): void {
    this.itensSignal.set([]);
  }

  private precoDemonstrativo(produto: Produto): number {
    // A API publica ainda nao expoe preco. Este valor e apenas para validar o fluxo do caixa.
    const base = [...produto.id].reduce((total, char) => total + char.charCodeAt(0), 0);
    return Number((((base % 45) + 5) + 0.9).toFixed(2));
  }
}
