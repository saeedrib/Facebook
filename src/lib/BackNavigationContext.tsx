import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { NavTab } from '../types';

export interface AppRouteState {
  tab: NavTab;
  profileUid: string | null;
  peerUid: string | null;
  pageId: string | null;
  groupId: string | null;
}

export const INITIAL_ROUTE: AppRouteState = {
  tab: 'feed',
  profileUid: null,
  peerUid: null,
  pageId: null,
  groupId: null,
};

interface OverlayEntry {
  id: string;
  onClose: () => void;
}

interface HistorySnapshot {
  allInOne: true;
  depth: number;
  route: AppRouteState;
  overlayIds: string[];
}

function routesEqual(a: AppRouteState, b: AppRouteState): boolean {
  return (
    a.tab === b.tab &&
    a.profileUid === b.profileUid &&
    a.peerUid === b.peerUid &&
    a.pageId === b.pageId &&
    a.groupId === b.groupId
  );
}

interface BackNavigationContextValue {
  route: AppRouteState;
  canGoBack: boolean;
  navigate: (next: AppRouteState) => void;
  resetRoute: (next?: AppRouteState) => void;
  goBack: (fallback?: AppRouteState) => void;
  pushOverlay: (id: string, onClose: () => void) => void;
  dismissOverlay: (id: string) => void;
}

const BackNavigationContext = createContext<BackNavigationContextValue | null>(null);

export function BackNavigationProvider({ children }: { children: ReactNode }) {
  const [route, setRoute] = useState<AppRouteState>(INITIAL_ROUTE);
  const [canGoBack, setCanGoBack] = useState(false);

  const routeRef = useRef<AppRouteState>(INITIAL_ROUTE);
  const depthRef = useRef<number>(0);
  const overlaysRef = useRef<OverlayEntry[]>([]);

  useEffect(() => {
    const current = window.history.state as HistorySnapshot | null;
    if (current && current.allInOne) {
      depthRef.current = current.depth;
      routeRef.current = current.route;
      setRoute(current.route);
      setCanGoBack(current.depth > 0);
    } else {
      const snapshot: HistorySnapshot = {
        allInOne: true,
        depth: 0,
        route: INITIAL_ROUTE,
        overlayIds: [],
      };
      window.history.replaceState(snapshot, '');
      depthRef.current = 0;
      routeRef.current = INITIAL_ROUTE;
      setCanGoBack(false);
    }

    const handlePopState = (event: PopStateEvent) => {
      const state = event.state as HistorySnapshot | null;
      if (!state || !state.allInOne) {
        return;
      }

      depthRef.current = state.depth;
      setCanGoBack(state.depth > 0);

      const remainingIds = new Set(state.overlayIds || []);
      const activeOverlays = overlaysRef.current;
      const toClose: OverlayEntry[] = [];
      const kept: OverlayEntry[] = [];

      for (const entry of activeOverlays) {
        if (remainingIds.has(entry.id)) {
          kept.push(entry);
        } else {
          toClose.push(entry);
        }
      }
      overlaysRef.current = kept;

      for (let i = toClose.length - 1; i >= 0; i--) {
        toClose[i].onClose();
      }

      if (!routesEqual(routeRef.current, state.route)) {
        routeRef.current = state.route;
        setRoute(state.route);
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback((next: AppRouteState) => {
    const currentState = window.history.state as HistorySnapshot | null;
    const hadOverlays = Boolean(
      currentState?.allInOne && currentState.overlayIds && currentState.overlayIds.length > 0
    );

    if (routesEqual(routeRef.current, next) && !hadOverlays) {
      return;
    }

    const activeOverlays = overlaysRef.current;
    if (activeOverlays.length > 0) {
      for (let i = activeOverlays.length - 1; i >= 0; i--) {
        activeOverlays[i].onClose();
      }
    }
    overlaysRef.current = [];
    routeRef.current = next;
    setRoute(next);

    if (hadOverlays) {
      const snapshot: HistorySnapshot = {
        allInOne: true,
        depth: depthRef.current,
        route: next,
        overlayIds: [],
      };
      window.history.replaceState(snapshot, '');
      setCanGoBack(depthRef.current > 0);
    } else {
      const nextDepth = depthRef.current + 1;
      depthRef.current = nextDepth;
      const snapshot: HistorySnapshot = {
        allInOne: true,
        depth: nextDepth,
        route: next,
        overlayIds: [],
      };
      window.history.pushState(snapshot, '');
      setCanGoBack(true);
    }
  }, []);

  const resetRoute = useCallback((next: AppRouteState = INITIAL_ROUTE) => {
    overlaysRef.current = [];
    depthRef.current = 0;
    routeRef.current = next;
    const snapshot: HistorySnapshot = {
      allInOne: true,
      depth: 0,
      route: next,
      overlayIds: [],
    };
    window.history.replaceState(snapshot, '');
    setRoute(next);
    setCanGoBack(false);
  }, []);

  const goBack = useCallback(
    (fallback?: AppRouteState) => {
      if (depthRef.current > 0) {
        window.history.back();
      } else if (fallback) {
        navigate(fallback);
      } else {
        resetRoute(INITIAL_ROUTE);
      }
    },
    [navigate, resetRoute]
  );

  const pushOverlay = useCallback((id: string, onClose: () => void) => {
    const existingIdx = overlaysRef.current.findIndex((o) => o.id === id);
    if (existingIdx !== -1) {
      overlaysRef.current[existingIdx] = { id, onClose };
      return;
    }

    overlaysRef.current = [...overlaysRef.current, { id, onClose }];
    const nextDepth = depthRef.current + 1;
    depthRef.current = nextDepth;
    const snapshot: HistorySnapshot = {
      allInOne: true,
      depth: nextDepth,
      route: routeRef.current,
      overlayIds: overlaysRef.current.map((o) => o.id),
    };
    window.history.pushState(snapshot, '');
    setCanGoBack(true);
  }, []);

  const dismissOverlay = useCallback((id: string) => {
    const existsInStack = overlaysRef.current.some((o) => o.id === id);
    if (!existsInStack) return;

    overlaysRef.current = overlaysRef.current.filter((o) => o.id !== id);
    const currentState = window.history.state as HistorySnapshot | null;
    if (currentState?.allInOne && currentState.overlayIds?.includes(id) && depthRef.current > 0) {
      window.history.back();
    }
  }, []);

  return (
    <BackNavigationContext.Provider
      value={{
        route,
        canGoBack,
        navigate,
        resetRoute,
        goBack,
        pushOverlay,
        dismissOverlay,
      }}
    >
      {children}
    </BackNavigationContext.Provider>
  );
}

export function useBackNavigation(): BackNavigationContextValue {
  const ctx = useContext(BackNavigationContext);
  if (!ctx) {
    throw new Error('useBackNavigation must be used inside BackNavigationProvider');
  }
  return ctx;
}
