import { ReactNode } from 'react';

interface BoardLayoutProps {
  side: ReactNode;
  children: ReactNode;
}

/** Layout de 2 colunas das abas de OKR: painel lateral + board de objetivos. */
export const BoardLayout = ({ side, children }: BoardLayoutProps) => (
  <div className="grid grid-cols-1 gap-6 lg:grid-cols-[300px_minmax(0,1fr)]">
    <aside className="lg:sticky lg:top-4 lg:self-start">{side}</aside>
    <main className="min-w-0">{children}</main>
  </div>
);
