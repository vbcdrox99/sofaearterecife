import { supabase } from '@/integrations/supabase/client';

export interface ProdutoCatalogoItem {
  id: string;
  nome: string;
  tecido: string;
  tamanho: string;
  profundidade_aberto?: string | null;
  created_at?: string;
}

export function parseDimensoes(dimensoes?: string | null): { largura: string; profundidade: string } {
  if (!dimensoes) return { largura: '', profundidade: '' };
  const limpa = dimensoes.replace(/\(?\s*aberto:?[^)]*\)?/gi, '').trim();
  const partes = limpa.split(/[xX×]/).map((s) => s.trim());
  return {
    largura: partes[0] || '',
    profundidade: partes[1] || '',
  };
}

export function formatDimensoes(largura?: string | null, profundidade?: string | null): string {
  return [largura?.trim(), profundidade?.trim()].filter(Boolean).join(' × ');
}

export const produtosCatalogoService = {
  async getAll(): Promise<ProdutoCatalogoItem[]> {
    const { data, error } = await supabase
      .from('produtos_catalogo')
      .select('id, nome, tecido, tamanho, profundidade_aberto, created_at')
      .order('nome', { ascending: true })
      .order('tecido', { ascending: true })
      .order('tamanho', { ascending: true });

    if (error) {
      console.warn('Aviso ao carregar catálogo de produtos:', error);
      return [];
    }
    return (data || []) as ProdutoCatalogoItem[];
  },

  /**
   * Salva uma combinação única (Nome + Tecido + Tamanho) no catálogo apenas
   * quando todos os 3 campos obrigatórios estiverem preenchidos.
   */
  async saveCombinationIfComplete(params: {
    nome?: string | null;
    tecido?: string | null;
    tamanho?: string | null;
    profundidadeAberto?: string | null;
    createdBy?: string | null;
  }): Promise<{ saved: boolean; alreadyExists?: boolean; item?: ProdutoCatalogoItem }> {
    const nome = (params.nome || '').trim();
    const tecido = (params.tecido || '').trim();
    const tamanho = (params.tamanho || '').trim();
    const profundidadeAberto = (params.profundidadeAberto || '').trim() || null;

    if (!nome || !tecido || !tamanho) {
      return { saved: false };
    }

    const { data: existentes } = await supabase
      .from('produtos_catalogo')
      .select('id, nome, tecido, tamanho, profundidade_aberto')
      .ilike('nome', nome)
      .ilike('tecido', tecido)
      .ilike('tamanho', tamanho);

    const exact = (existentes || []).find(
      (item) =>
        item.nome.trim().toLowerCase() === nome.toLowerCase() &&
        item.tecido.trim().toLowerCase() === tecido.toLowerCase() &&
        item.tamanho.trim().toLowerCase() === tamanho.toLowerCase()
    );

    if (exact) {
      if (profundidadeAberto && !exact.profundidade_aberto) {
        await supabase
          .from('produtos_catalogo')
          .update({ profundidade_aberto: profundidadeAberto })
          .eq('id', exact.id);
      }
      return { saved: false, alreadyExists: true, item: exact as ProdutoCatalogoItem };
    }

    const { data: inserido, error } = await supabase
      .from('produtos_catalogo')
      .insert({
        nome,
        tecido,
        tamanho,
        profundidade_aberto: profundidadeAberto,
        created_by: params.createdBy || null,
      })
      .select('id, nome, tecido, tamanho, profundidade_aberto, created_at')
      .single();

    if (error) {
      // 23505 = conflito de índice único case-insensitive
      if ((error as any)?.code === '23505') {
        return { saved: false, alreadyExists: true };
      }
      console.warn('Aviso ao salvar combinação no catálogo:', error);
      return { saved: false };
    }

    return { saved: true, item: inserido as ProdutoCatalogoItem };
  },
};
