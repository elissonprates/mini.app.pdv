import { Injectable } from '@angular/core';
import { VendaSimulada } from '../models/venda';

@Injectable({ providedIn: 'root' })
export class PagamentoService {
  async finalizarCompra(total: number): Promise<Pick<VendaSimulada, 'id' | 'criadaEm' | 'total'>> {
    await new Promise(resolve => setTimeout(resolve, 850));

    return {
      id: `PDV-${Date.now().toString().slice(-8)}`,
      criadaEm: new Date(),
      total,
    };
  }
}
