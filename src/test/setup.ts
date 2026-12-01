import '@testing-library/jest-dom';
import React from 'react';
import { vi } from 'vitest';

const createQueryBuilder = () => {
  const result = { data: [], error: null };
  const singleResult = { data: null, error: null };
  const builder: Record<string, unknown> = {
    select: vi.fn(() => builder),
    insert: vi.fn(() => builder),
    update: vi.fn(() => builder),
    delete: vi.fn(() => builder),
    eq: vi.fn(() => builder),
    neq: vi.fn(() => builder),
    in: vi.fn(() => builder),
    order: vi.fn(() => builder),
    limit: vi.fn(() => builder),
    single: vi.fn().mockResolvedValue(singleResult),
    maybeSingle: vi.fn().mockResolvedValue(singleResult),
    then: (onFulfilled?: (value: typeof result) => unknown, onRejected?: (reason: unknown) => unknown) =>
      Promise.resolve(result).then(onFulfilled, onRejected),
  };
  return builder;
};

// Mock do Supabase
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    auth: {
      getSession: vi.fn().mockResolvedValue({ data: { session: null } }),
      onAuthStateChange: vi.fn().mockReturnValue({ data: { subscription: { unsubscribe: vi.fn() } } }),
      signInWithPassword: vi.fn(),
      signOut: vi.fn(),
    },
    from: vi.fn(() => createQueryBuilder()),
  },
}));

// Mock do React Router
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => vi.fn(),
    useLocation: () => ({ pathname: '/' }),
  };
});

const createMotionMock = (tag: keyof JSX.IntrinsicElements) =>
  React.forwardRef<HTMLElement, Record<string, unknown>>(
    ({ whileHover, whileTap, initial, animate, exit, transition, variants, layout, layoutId, ...props }, ref) => {
      void whileHover;
      void whileTap;
      void initial;
      void animate;
      void exit;
      void transition;
      void variants;
      void layout;
      void layoutId;
      return React.createElement(tag, { ...props, ref });
    }
  );

// Mock do Framer Motion
vi.mock('framer-motion', () => ({
  motion: {
    div: createMotionMock('div'),
    aside: createMotionMock('aside'),
    main: createMotionMock('main'),
    button: createMotionMock('button'),
  },
  AnimatePresence: ({ children }: { children: React.ReactNode }) => children,
}));

// Mock das variáveis de ambiente
Object.defineProperty(window, 'import', {
  value: {
    meta: {
      env: {
        VITE_SUPABASE_URL: 'http://localhost:54321',
        VITE_SUPABASE_ANON_KEY: 'test-key',
      },
    },
  },
});