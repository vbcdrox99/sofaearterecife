-- 1. Policy para fábrica visualizar/atualizar pedidos de todas as lojas
CREATE POLICY "fabrica_view_all_pedidos" ON public.pedidos
FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.profiles
    WHERE profiles.user_id = auth.uid()
      AND profiles.role = 'fabrica'::public.app_role
  )
);

-- 2. Campo de anotação interna em pedido_itens (nunca vai para PDFs)
ALTER TABLE public.pedido_itens
ADD COLUMN IF NOT EXISTS nota_interna TEXT;

-- 3. Tabela de catálogo de combinações únicas (Nome + Tecido + Tamanho)
CREATE TABLE IF NOT EXISTS public.produtos_catalogo (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome TEXT NOT NULL,
  tecido TEXT NOT NULL,
  tamanho TEXT NOT NULL,
  profundidade_aberto TEXT,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_produtos_catalogo_unique
  ON public.produtos_catalogo (lower(trim(nome)), lower(trim(tecido)), lower(trim(tamanho)));

CREATE INDEX IF NOT EXISTS idx_produtos_catalogo_nome
  ON public.produtos_catalogo (lower(nome));

ALTER TABLE public.produtos_catalogo ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Autenticados podem ler produtos_catalogo"
ON public.produtos_catalogo
FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Autenticados podem inserir produtos_catalogo"
ON public.produtos_catalogo
FOR INSERT
TO authenticated
WITH CHECK (true);

CREATE POLICY "Autenticados podem atualizar produtos_catalogo"
ON public.produtos_catalogo
FOR UPDATE
USING (true);

CREATE POLICY "Autenticados podem deletar produtos_catalogo"
ON public.produtos_catalogo
FOR DELETE
USING (true);

CREATE TRIGGER update_produtos_catalogo_updated_at
BEFORE UPDATE ON public.produtos_catalogo
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();
