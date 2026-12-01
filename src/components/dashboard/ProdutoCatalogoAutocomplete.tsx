import { useState, useMemo, useRef, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Layers, Ruler, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { ProdutoCatalogoItem } from '@/services/produtosCatalogoService';

interface ProdutoCatalogoAutocompleteProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  onSelectCombination: (item: ProdutoCatalogoItem) => void;
  catalogoItems: ProdutoCatalogoItem[];
  placeholder?: string;
  autoFocus?: boolean;
  className?: string;
}

export function ProdutoCatalogoAutocomplete({
  id,
  value,
  onChange,
  onSelectCombination,
  catalogoItems,
  placeholder = 'Ex: Sofá Luna, Sofá Cama Bira, Poltrona...',
  autoFocus = false,
  className,
}: ProdutoCatalogoAutocompleteProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const sugestoes = useMemo(() => {
    const query = value.trim().toLowerCase();
    if (!query) {
      return catalogoItems.slice(0, 8);
    }
    const termos = query.split(/\s+/).filter(Boolean);
    return catalogoItems
      .filter((item) => {
        const texto = `${item.nome} ${item.tecido} ${item.tamanho}`.toLowerCase();
        return termos.every((t) => texto.includes(t));
      })
      .slice(0, 10);
  }, [value, catalogoItems]);

  return (
    <div ref={containerRef} className="relative">
      <Input
        id={id}
        value={value}
        onFocus={() => setOpen(true)}
        onChange={(e) => {
          onChange(e.target.value);
          setOpen(true);
        }}
        placeholder={placeholder}
        className={className}
        autoFocus={autoFocus}
        autoComplete="off"
      />

      {open && catalogoItems.length > 0 && (
        <div className="absolute left-0 right-0 z-50 mt-1.5 rounded-xl border bg-popover text-popover-foreground shadow-lg overflow-hidden">
          <div className="px-3 py-1.5 bg-muted/50 border-b flex items-center justify-between text-[11px] text-muted-foreground">
            <span className="flex items-center gap-1.5 font-medium">
              <Sparkles className="w-3 h-3 text-primary" />
              Combinações salvas (Nome + Tecido + Tamanho)
            </span>
            <span>{sugestoes.length} encontrada(s)</span>
          </div>

          {sugestoes.length > 0 ? (
            <div className="max-h-56 overflow-y-auto divide-y divide-border/50">
              {sugestoes.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onMouseDown={(e) => {
                    // Evita perder foco antes do clique registrar
                    e.preventDefault();
                    onSelectCombination(item);
                    setOpen(false);
                  }}
                  className="w-full text-left px-3 py-2.5 hover:bg-primary/5 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 cursor-pointer"
                >
                  <span className="font-semibold text-sm text-foreground">{item.nome}</span>
                  <div className="flex items-center flex-wrap gap-1.5">
                    <Badge variant="secondary" className="text-[11px] font-medium gap-1">
                      <Layers className="w-3 h-3 text-primary" />
                      {item.tecido}
                    </Badge>
                    <Badge variant="outline" className="text-[11px] font-medium gap-1">
                      <Ruler className="w-3 h-3 text-primary" />
                      {item.tamanho}
                      {item.profundidade_aberto ? ` (Aberto: ${item.profundidade_aberto})` : ''}
                    </Badge>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="px-3 py-2.5 text-xs text-muted-foreground">
              Nenhuma combinação salva para "{value.trim()}". Preencha Nome + Tecido + Tamanho para salvar como nova opção.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
