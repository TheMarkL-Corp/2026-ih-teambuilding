import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ConfettiBurst } from './components/ConfettiBurst';
import { CornerClock } from './components/CornerClock';
import { HostDock } from './components/HostDock';
import { StageBackground } from './components/StageBackground';
import { useCheckInSync } from './lib/sheetsApi';
import {
  createStageSync,
  isCheckInMode,
  isStageMode as checkStageMode,
} from './lib/sync';
import { eventReducer, loadEventState, saveEventState } from './store/eventReducer';
import type { EmployeeRecord, EventAction, EventState, SuitId } from './types/event';
import { BringMeView } from './views/BringMeView';
import { CheckInView } from './views/CheckInView';
import { DroneRaceView } from './views/DroneRaceView';
import { GiftExchangeView } from './views/GiftExchangeView';
import { InfoTimerView } from './views/InfoTimerView';
import { OverviewView } from './views/OverviewView';
import { PhotoshootView } from './views/PhotoshootView';
import { ScoreboardView } from './views/ScoreboardView';

type AppAction = EventAction | { type: '__SYNC_STATE__'; payload: EventState };

function appReducer(state: EventState, action: AppAction): EventState {
  if (action.type === '__SYNC_STATE__') {
    return action.payload;
  }
  return eventReducer(state, action);
}

export function App() {
  const stageMode = useMemo(
    () => checkStageMode(typeof window !== 'undefined' ? window.location.search : ''),
    []
  );
  const coordinatorMode = useMemo(
    () => isCheckInMode(typeof window !== 'undefined' ? window.location.search : ''),
    []
  );

  const [state, dispatch] = useReducer(appReducer, undefined, () => loadEventState());
  const [dockVisible, setDockVisible] = useState(true);
  const [muted, setMuted] = useState(false);
  const [clockVisible, setClockVisible] = useState(true);
  const [confettiKey, setConfettiKey] = useState(0);
  const [cleanPhotoMode, setCleanPhotoMode] = useState(false);

  const syncRef = useRef<ReturnType<typeof createStageSync> | null>(null);
  const isRemoteUpdateRef = useRef(false);

  const triggerCelebrate = useCallback(() => {
    setConfettiKey((prev) => prev + 1);
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (typeof document === 'undefined') return;
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {
        // Ignore fullscreen permission errors in non-interactive environments
      });
    } else {
      document.exitFullscreen?.().catch(() => {
        // Ignore exit fullscreen errors
      });
    }
  }, []);

  useEffect(() => {
    const sync = createStageSync((incomingState) => {
      isRemoteUpdateRef.current = true;
      dispatch({ type: '__SYNC_STATE__', payload: incomingState });
    });
    syncRef.current = sync;
    return () => {
      sync.close();
      syncRef.current = null;
    };
  }, []);

  const hasSyncedOnceRef = useRef(false);

  const handleEmployeesSynced = useCallback((employees: EmployeeRecord[]) => {
    const syncedAt = hasSyncedOnceRef.current ? new Date().toISOString() : undefined;
    hasSyncedOnceRef.current = true;
    dispatch({ type: 'SET_EMPLOYEES', employees, syncedAt });
  }, []);

  const {
    syncState: checkInSyncState,
    refreshNow: refreshCheckIns,
    updateApiUrl: updateCheckInApiUrl,
    submitCheckIn,
    submitUncheckIn,
  } = useCheckInSync({
    enabled:
      coordinatorMode ||
      stageMode ||
      state.activeSegmentId === 'check-in' ||
      state.activeSegmentId === 'overview',
    onEmployeesSynced: handleEmployeesSynced,
  });

  const handleEmployeeCheckIn = useCallback(
    async (employeeId: string, suit: SuitId) => {
      const checkedInAt = new Date().toISOString();
      dispatch({ type: 'CHECK_IN_EMPLOYEE', employeeId, suit, checkedInAt });
      await submitCheckIn(employeeId, suit, checkedInAt);
    },
    [submitCheckIn]
  );

  const handleEmployeeUncheckIn = useCallback(
    async (employeeId: string) => {
      dispatch({ type: 'UNCHECK_IN_EMPLOYEE', employeeId });
      await submitUncheckIn(employeeId);
    },
    [submitUncheckIn]
  );

  useEffect(() => {
    if (isRemoteUpdateRef.current) {
      isRemoteUpdateRef.current = false;
      return;
    }
    if (!stageMode) {
      saveEventState(state);
      syncRef.current?.broadcast(state);
    }
  }, [state, stageMode]);

  useEffect(() => {
    window.scrollTo?.({ top: 0, behavior: 'auto' });
    if (state.activeSegmentId !== 'photoshoot') {
      setCleanPhotoMode(false);
    }
  }, [state.activeSegmentId]);

  useEffect(() => {
    if (stageMode || coordinatorMode) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (event.metaKey || event.ctrlKey || event.altKey) {
        return;
      }

      switch (event.key) {
        case 'ArrowLeft':
          event.preventDefault();
          dispatch({ type: 'PREV_SEGMENT' });
          break;
        case 'ArrowRight':
          event.preventDefault();
          dispatch({ type: 'NEXT_SEGMENT' });
          break;
        case 'h':
        case 'H':
          event.preventDefault();
          setDockVisible((prev) => !prev);
          break;
        case 'm':
        case 'M':
          event.preventDefault();
          setMuted((prev) => !prev);
          break;
        case 'c':
        case 'C':
          event.preventDefault();
          setClockVisible((prev) => !prev);
          break;
        case 'f':
        case 'F':
          event.preventDefault();
          toggleFullscreen();
          break;
        case 'Escape':
          if (cleanPhotoMode) {
            event.preventDefault();
            setCleanPhotoMode(false);
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [stageMode, coordinatorMode, toggleFullscreen, cleanPhotoMode]);

  const activeSegment =
    state.segments.find((seg) => seg.id === state.activeSegmentId) ?? state.segments[0];

  const renderActiveView = () => {
    switch (state.activeSegmentId) {
      case 'overview':
        return <OverviewView state={state} dispatch={dispatch} isStageMode={stageMode} />;
      case 'check-in':
        return (
          <CheckInView
            isStageMode={stageMode}
            employees={state.employees}
            muted={muted}
            syncState={checkInSyncState}
            onCheckIn={handleEmployeeCheckIn}
            onUncheckIn={handleEmployeeUncheckIn}
            onRefresh={refreshCheckIns}
            onUpdateApiUrl={updateCheckInApiUrl}
          />
        );
      case 'bring-me':
        return (
          <BringMeView
            state={state}
            dispatch={dispatch}
            isStageMode={stageMode}
            muted={muted}
            onCelebrate={triggerCelebrate}
          />
        );
      case 'rules-briefing':
      case 'practice-flight':
      case 'break':
        return (
          <InfoTimerView
            segmentId={state.activeSegmentId}
            muted={muted}
            isStageMode={stageMode}
          />
        );
      case 'race-1':
      case 'race-2':
      case 'race-3-finals':
      case 'award-ceremony':
        return (
          <DroneRaceView
            segmentId={state.activeSegmentId}
            state={state}
            dispatch={dispatch}
            muted={muted}
            readOnly={stageMode}
          />
        );
      case 'scoreboard':
        return (
          <ScoreboardView
            state={state}
            dispatch={dispatch}
            isStageMode={stageMode}
            muted={muted}
            onCelebrate={triggerCelebrate}
          />
        );
      case 'gift-exchange':
        return (
          <GiftExchangeView
            state={state}
            dispatch={dispatch}
            isStageMode={stageMode}
            muted={muted}
            onCelebrate={triggerCelebrate}
          />
        );
      case 'photoshoot':
        return (
          <PhotoshootView
            state={state}
            dispatch={dispatch}
            isStageMode={stageMode}
            cleanPhotoMode={cleanPhotoMode}
            onToggleCleanPhoto={() => setCleanPhotoMode((prev) => !prev)}
          />
        );
      default:
        return <OverviewView state={state} dispatch={dispatch} isStageMode={stageMode} />;
    }
  };

  if (coordinatorMode) {
    return (
      <div className="relative min-h-screen w-full overflow-x-hidden text-white">
        <StageBackground />
        <main className="relative z-10 mx-auto min-h-screen w-full">
          <CheckInView
            isStageMode={false}
            isCoordinatorMode={true}
            employees={state.employees}
            muted={muted}
            syncState={checkInSyncState}
            onCheckIn={handleEmployeeCheckIn}
            onUncheckIn={handleEmployeeUncheckIn}
            onRefresh={refreshCheckIns}
            onUpdateApiUrl={updateCheckInApiUrl}
          />
        </main>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden text-white">
      <StageBackground />

      <CornerClock
        visible={clockVisible && !cleanPhotoMode}
        segmentTitle={activeSegment?.title ?? 'Event'}
        timeRange={activeSegment?.timeRange ?? ''}
      />

      <ConfettiBurst triggerKey={confettiKey} />

      <main
        className={`relative z-10 mx-auto min-h-screen w-full max-w-7xl px-4 sm:px-6 lg:px-8 ${
          clockVisible && !cleanPhotoMode ? 'pt-24' : 'pt-8'
        } ${!stageMode && dockVisible && !cleanPhotoMode ? 'pb-28' : 'pb-8'}`}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={state.activeSegmentId}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.22 }}
          >
            {renderActiveView()}
          </motion.div>
        </AnimatePresence>
      </main>

      <HostDock
        isStageMode={stageMode}
        dockVisible={dockVisible && !cleanPhotoMode}
        segments={state.segments}
        activeSegmentId={state.activeSegmentId}
        muted={muted}
        clockVisible={clockVisible}
        onPrevSegment={() => dispatch({ type: 'PREV_SEGMENT' })}
        onNextSegment={() => dispatch({ type: 'NEXT_SEGMENT' })}
        onSelectSegment={(segmentId) =>
          dispatch({ type: 'SET_ACTIVE_SEGMENT', segmentId })
        }
        onToggleSegment={(segmentId) =>
          dispatch({ type: 'TOGGLE_SEGMENT', segmentId })
        }
        onToggleMute={() => setMuted((prev) => !prev)}
        onToggleClock={() => setClockVisible((prev) => !prev)}
        onToggleFullscreen={toggleFullscreen}
        onResetEvent={() => dispatch({ type: 'RESET_EVENT' })}
      />
    </div>
  );
}

export default App;
