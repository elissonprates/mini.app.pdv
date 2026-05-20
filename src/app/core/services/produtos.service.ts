import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { PaginadoResponse } from '../models/paginado-response';
import { Produto } from '../models/produto';

@Injectable({ providedIn: 'root' })
export class ProdutosService {
  private readonly http = inject(HttpClient);

  listar(apelidoLoja: string, termo: string, pagina = 1, tamanhoPagina = 12): Observable<PaginadoResponse<Produto>> {
    let params = new HttpParams()
      .set('pagina', pagina)
      .set('tamanhoPagina', tamanhoPagina)
      .set('ordenarPor', 'descricao')
      .set('direcao', 'asc');

    if (termo.trim()) {
      params = params.set('termo', termo.trim());
    }

    return this.http.get<PaginadoResponse<Produto>>(
      `${environment.apiBaseUrl}/publico/lojas/${apelidoLoja}/produtos`,
      { params },
    );
  }
}
