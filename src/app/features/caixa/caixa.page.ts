import { CommonModule } from '@angular/common';
import { Component, DestroyRef, ElementRef, ViewChild, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Subject, debounceTime, finalize, switchMap, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Produto } from '../../core/models/produto';
import { VendaSimulada } from '../../core/models/venda';
import { CarrinhoService } from '../../core/services/carrinho.service';
import { PagamentoService } from '../../core/services/pagamento.service';
import { ProdutosService } from '../../core/services/produtos.service';

type EtapaCaixa = 'inicio' | 'compra' | 'finalizacao' | 'recibo';

@Component({
  selector: 'app-caixa-page',
  imports: [CommonModule, FormsModule],
  templateUrl: './caixa.page.html',
  styleUrl: './caixa.page.scss',
})
export class CaixaPage {
  private readonly produtosService = inject(ProdutosService);
  private readonly pagamentoService = inject(PagamentoService);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly carrinho = inject(CarrinhoService);
  private readonly buscar$ = new Subject<void>();

  @ViewChild('campoBusca') private campoBusca?: ElementRef<HTMLInputElement>;

  protected readonly etapa = signal<EtapaCaixa>('inicio');
  protected readonly produtos = signal<Produto[]>([]);
  protected readonly carregando = signal(false);
  protected readonly finalizando = signal(false);
  protected readonly erro = signal<string | null>(null);
  protected readonly venda = signal<VendaSimulada | null>(null);
  protected readonly apelidoLoja = signal(environment.apelidoLojaPadrao);

  protected termo = '';

  protected readonly totalFormatado = computed(() => this.moeda(this.carrinho.total()));

  constructor() {
    this.buscar$
      .pipe(
        debounceTime(180),
        tap(() => {
          this.carregando.set(true);
          this.erro.set(null);
        }),
        switchMap(() =>
          this.produtosService
            .listar(this.apelidoLoja(), this.termo)
            .pipe(finalize(() => this.carregando.set(false))),
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: resposta => this.produtos.set(resposta.itens),
        error: () => {
          this.produtos.set([]);
          this.erro.set('Nao foi possivel consultar os produtos da API.');
        },
      });
  }

  protected iniciarCompra(): void {
    this.etapa.set('compra');
    this.termo = '';
    this.venda.set(null);
    this.carrinho.limpar();
    this.pesquisar();
    this.focarBusca();
  }

  protected pesquisar(): void {
    this.buscar$.next();
  }

  protected adicionar(produto: Produto): void {
    this.carrinho.adicionar(produto);
    this.termo = '';
    this.pesquisar();
    this.focarBusca();
  }

  protected alterarQuantidade(produtoId: string, quantidade: number): void {
    this.carrinho.alterarQuantidade(produtoId, quantidade);
  }

  protected cancelarCompra(): void {
    this.carrinho.limpar();
    this.produtos.set([]);
    this.termo = '';
    this.etapa.set('inicio');
  }

  protected irParaFinalizacao(): void {
    if (this.carrinho.vazio()) return;
    this.etapa.set('finalizacao');
  }

  protected async finalizarCompra(): Promise<void> {
    if (this.carrinho.vazio() || this.finalizando()) return;

    this.finalizando.set(true);
    const resultado = await this.pagamentoService.finalizarCompra(this.carrinho.total());
    this.venda.set({
      ...resultado,
      itens: this.carrinho.itens(),
    });
    this.finalizando.set(false);
    this.etapa.set('recibo');
  }

  protected novaCompra(): void {
    this.iniciarCompra();
  }

  protected voltarCompra(): void {
    this.etapa.set('compra');
    this.focarBusca();
  }

  protected moeda(valor: number): string {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor);
  }

  protected dataHora(data: Date): string {
    return new Intl.DateTimeFormat('pt-BR', {
      dateStyle: 'short',
      timeStyle: 'short',
    }).format(data);
  }

  protected trackByProduto(_: number, produto: Produto): string {
    return produto.id;
  }

  private focarBusca(): void {
    setTimeout(() => this.campoBusca?.nativeElement.focus(), 0);
  }
}
