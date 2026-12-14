/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo, useEffect, useRef, ChangeEvent } from 'react';
import {
  PartyCode,
  getCoalitionPartyForSeat,
  getCoalitionSwingForSeat,
} from './data';
import { ElectorateMap } from './components/ElectorateMap';
import { ParliamentBalanceBar } from './components/ParliamentBalanceBar';
import { ParliamentHemicycle } from './components/ParliamentHemicycle';
import { ScenarioControls } from './components/ScenarioControls';
import { ElectorateDetail } from './components/ElectorateDetail';
import { ElectorateList } from './components/ElectorateList';
import { UserGuideModal, GuideTab } from './components/UserGuideModal';
import { SplitPane } from './components/SplitPane';
import { ShareRestoreModal, FeedbackState } from './components/ShareRestoreModal';
import { SettingsModal } from './components/SettingsModal';
import { SnapshotSettingsProvider, useSnapshotSettings } from './context/SnapshotSettingsContext';
import { RefreshCw, BookOpen, Share2, Settings, Radio } from 'lucide-react';
import {
  LiveVecSnapshot,
  loadCachedLiveVecSnapshot,
  scrapeLive2026VecResults,
  buildLiveVecPrimariesScenarioState,
  buildLiveVec2cpScenarioState,
} from './services/vecLiveScraper';
import {
  encodeScenarioString,
  decodeScenarioString,
  getScenarioSummary,
  UnifiedScenarioState,
} from './utils/scenarioString';
import { logSettledScenario, logImmediateMilestone } from './services/googleSheetLogger';
import {
  PartyGroup,
  PartyTransferFlow,
  PreferenceModelDeltas,
  INITIAL_PREFERENCE_DELTAS,
  computeAdjustedPrimaryShares,
  deriveLiveCandidateMinorOtherVotes,
  getBaselineElectorates,
  getBaselinePreferenceMap,
  getBaselineStatewideShares,
  simulateElectorateWithPreferences,
} from './utils/preferenceEngine';
import {
  BaselineYear,
  PartySwings,
  SLIDER_PARTIES,
  INITIAL_PARTY_SWINGS,
  TransferOverridesMap,
} from './types/simulator';

export default function App() {
  return (
    <SnapshotSettingsProvider>
      <SimulatorWorkspace />
    </SnapshotSettingsProvider>
  );
}

function mergeTransferMaps(
  ...maps: (TransferOverridesMap | undefined | null)[]
): TransferOverridesMap {
  const merged: TransferOverridesMap = {};
  maps.forEach((m) => {
    if (!m) return;
    (Object.entries(m) as [PartyGroup, Partial<PartyTransferFlow>][]).forEach(([from, flows]) => {
      if (flows && typeof flows === 'object') {
        merged[from] = {
          ...(merged[from] || {}),
          ...flows,
        };
      }
    });
  });
  return merged;
}

function mapSwingsToPrimaryDeltas(
  swings: PartySwings,
  coalitionMode: 'LIB' | 'NAT' | 'WEIGHTED',
  baselineYear: BaselineYear = '2022'
): Record<PartyGroup, number> {
  const libSwing = swings.LIB || 0;
  const natSwing = swings.NAT || 0;
  const baseShares = getBaselineStatewideShares(baselineYear);
  const totalCoalBase = (baseShares.LIB || 0) + (baseShares.NAT || 0) || 1;
  let coalSwing = 0;

  if (coalitionMode === 'LIB') {
    coalSwing = libSwing;
  } else if (coalitionMode === 'NAT') {
    coalSwing = natSwing;
  } else if (Math.abs(natSwing) < 0.05 && Math.abs(libSwing) >= 0.05) {
    coalSwing = libSwing;
  } else if (Math.abs(libSwing) < 0.05 && Math.abs(natSwing) >= 0.05) {
    coalSwing = natSwing;
  } else {
    coalSwing = Number(
      ((libSwing * (baseShares.LIB || 0) + natSwing * (baseShares.NAT || 0)) / totalCoalBase).toFixed(1)
    );
  }

  return {
    ALP: Number((swings.ALP || 0).toFixed(1)),
    COALITION: Number(coalSwing.toFixed(1)),
    GRN: Number((swings.GRN || 0).toFixed(1)),
    VS: Number((swings.VS || 0).toFixed(1)),
    ON: Number((swings.ON || 0).toFixed(1)),
    OTH: Number((swings.IND || 0).toFixed(1)),
  };
}

function SimulatorWorkspace() {
  const { userName, openSettings } = useSnapshotSettings();

  // Baseline Election Year ('2022' or bundled '2026' VEC counts — default '2026')
  const [baselineYear, setBaselineYear] = useState<BaselineYear>('2026');
  const baseElectorates = useMemo(() => getBaselineElectorates(baselineYear), [baselineYear]);
  const basePreferenceMap = useMemo(() => getBaselinePreferenceMap(baselineYear), [baselineYear]);

  // Unified Primary Swings State (Global > Region > Seat)
  const [globalPartySwings, setGlobalPartySwings] = useState<PartySwings>(INITIAL_PARTY_SWINGS);
  const [regionalPartySwings, setRegionalPartySwings] = useState<Record<string, PartySwings>>({});
  const [seatPartySwings, setSeatPartySwings] = useState<Record<string, PartySwings>>({});

  // Unified Preference Transfer Overrides State (Global > Region > Seat)
  const [globalTransfers, setGlobalTransfers] = useState<TransferOverridesMap>({});
  const [regionalTransfers, setRegionalTransfers] = useState<Record<string, TransferOverridesMap>>({});
  const [seatTransfers, setSeatTransfers] = useState<Record<string, TransferOverridesMap>>({});

  // Manual Seat Overrides & Active Preset
  const [customOverrides, setCustomOverrides] = useState<Record<string, PartyCode>>({});
  const [activePresetId, setActivePresetId] = useState<string | null>('election_2026');
  const [excludeOtherFirst, setExcludeOtherFirst] = useState<boolean>(false);
  const [sankeyAutoRebalance, setSankeyAutoRebalance] = useState<boolean>(true);
  const [isLiveVecPrimariesActive, setIsLiveVecPrimariesActive] = useState<boolean>(false);

  // Refs for synchronous batched updates during fast drags
  const globalPartySwingsRef = useRef<PartySwings>(globalPartySwings);
  globalPartySwingsRef.current = globalPartySwings;
  const globalTransfersRef = useRef<TransferOverridesMap>(globalTransfers);
  globalTransfersRef.current = globalTransfers;

  // Selection & Paint Brush State
  const [selectedRegionId, setSelectedRegionId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [paintBrushParty, setPaintBrushParty] = useState<PartyCode | null>(null);

  // Modals & Unified Share/Restore State
  const [isShareModalOpen, setIsShareModalOpen] = useState<boolean>(false);
  const [importScenarioInput, setImportScenarioInput] = useState<string>('');
  const [copiedFeedback, setCopiedFeedback] = useState<boolean>(false);
  const [feedbackMessage, setFeedbackMessage] = useState<FeedbackState | null>(null);
  const [showGuideModal, setShowGuideModal] = useState<boolean>(false);
  const [guideModalTab, setGuideModalTab] = useState<GuideTab>('quickstart');

  // Live 2026 VEC Scraper State
  const [liveVecSnapshot, setLiveVecSnapshot] = useState<LiveVecSnapshot | null>(() =>
    loadCachedLiveVecSnapshot()
  );
  const [liveVecFetching, setLiveVecFetching] = useState<boolean>(false);
  const [liveVecProgress, setLiveVecProgress] = useState<{ done: number; total: number } | null>(
    null
  );
  const [liveVecError, setLiveVecError] = useState<string | null>(null);

  const handleOpenGuide = (tab: GuideTab = 'quickstart') => {
    setGuideModalTab(tab);
    setShowGuideModal(true);
  };

  // Single Unified Evaluation Pipeline across all 88 seats
  // When Live VEC 2CP is active, bypass the preference model completely and use VEC 2CP data directly.
  const simulatedElectorates = useMemo(() => {
    return baseElectorates.map((e) => {
      const liveSeat = liveVecSnapshot?.seats[e.id];
      const formatLiveParty = (p: PartyCode) => (p === 'IND' ? 'OTH' : p);
      const liveSummary =
        liveSeat && liveSeat.twoCandidateTotalVotes > 0 && liveSeat.twoCandidateShares.length >= 2
          ? `Live VEC 2CP: ${formatLiveParty(liveSeat.twoCandidateShares[0].party)} ${liveSeat.twoCandidateShares[0].pct.toFixed(1)}% vs ${formatLiveParty(liveSeat.twoCandidateShares[1].party)} ${liveSeat.twoCandidateShares[1].pct.toFixed(1)}% (${liveSeat.countedPct.toFixed(1)}% counted)`
          : liveSeat && liveSeat.formalVotes > 0
          ? `Live VEC: ${liveSeat.countedPct.toFixed(1)}% counted (${liveSeat.formalVotes.toLocaleString()} formal)`
          : liveSeat
          ? 'Live VEC: 0% counted'
          : undefined;

      if (activePresetId === 'live_vec_2cp') {
        const primaryShares = computeAdjustedPrimaryShares(
          e,
          INITIAL_PREFERENCE_DELTAS,
          {},
          {},
          baselineYear
        );
        const hasLive2cp = Boolean(
          liveSeat &&
            liveSeat.twoCandidateTotalVotes > 0 &&
            liveSeat.twoCandidateShares.length >= 2
        );

        const resolvedParty =
          customOverrides[e.id] ||
          (liveSeat?.isDeclared && liveSeat.declaredParty
            ? liveSeat.declaredParty
            : hasLive2cp
            ? liveSeat!.twoCandidateShares[0].party
            : e.originalParty);

        let resolvedTwoCandidateShares = hasLive2cp
          ? liveSeat!.twoCandidateShares
          : (() => {
              const winnerPct = Number((50 + e.originalMargin / 2).toFixed(1));
              const runnerUpParty: PartyCode =
                e.originalParty === 'ALP' ? getCoalitionPartyForSeat(e) : 'ALP';
              return [
                { party: resolvedParty, pct: winnerPct },
                {
                  party: resolvedParty === runnerUpParty ? e.originalParty : runnerUpParty,
                  pct: Number((100 - winnerPct).toFixed(1)),
                },
              ];
            })();

        // Ensure manual seat override respects custom winner display if user painted a seat
        if (customOverrides[e.id] && hasLive2cp && customOverrides[e.id] !== resolvedTwoCandidateShares[0].party) {
          const overrideParty = customOverrides[e.id];
          if (overrideParty === resolvedTwoCandidateShares[1]?.party) {
            resolvedTwoCandidateShares = [
              resolvedTwoCandidateShares[1],
              resolvedTwoCandidateShares[0],
            ];
          }
        }

        const resolvedMargin = hasLive2cp
          ? Number(
              Math.max(
                0.1,
                Math.abs(
                  liveSeat!.twoCandidateShares[0].pct - liveSeat!.twoCandidateShares[1].pct
                )
              ).toFixed(1)
            )
          : e.originalMargin;

        return {
          ...e,
          currentParty: resolvedParty,
          margin: resolvedMargin,
          primaryShares,
          twoCandidateShares: resolvedTwoCandidateShares,
          liveSummary,
          usedFlows: [] as string[],
        };
      }

      const activeSwings =
        seatPartySwings[e.id] || regionalPartySwings[e.region] || globalPartySwings;
      const coalSwing = getCoalitionSwingForSeat(e, activeSwings);

      const mergedTransfers = mergeTransferMaps(
        globalTransfers,
        regionalTransfers[e.region],
        seatTransfers[e.id]
      );

      const unifiedDeltas: PreferenceModelDeltas = {
        primaryDeltas: {
          ALP: activeSwings.ALP || 0,
          COALITION: coalSwing,
          GRN: activeSwings.GRN || 0,
          VS: activeSwings.VS || 0,
          ON: activeSwings.ON || 0,
          OTH: activeSwings.IND || 0,
        },
        transferOverrides: mergedTransfers,
      };

      let minorOtherVotes: number | undefined;
      if (
        isLiveVecPrimariesActive &&
        liveSeat &&
        liveSeat.formalVotes > 0 &&
        liveSeat.candidates.length > 0
      ) {
        const baseOth = basePreferenceMap[e.id]?.primaryVotes.OTH || 0;
        const totalBase = basePreferenceMap[e.id]?.totalFormalVotes || 1;
        const currentOth = Math.max(
          0,
          baseOth + Math.round(((activeSwings.IND || 0) / 100) * totalBase)
        );
        const liveSplit = deriveLiveCandidateMinorOtherVotes(
          liveSeat.candidates,
          currentOth
        );
        minorOtherVotes = liveSplit?.minorVotes;
      }

      const { party, margin, primaryShares, twoCandidateShares, usedFlows } =
        simulateElectorateWithPreferences(
          e,
          unifiedDeltas,
          {},
          {},
          customOverrides,
          {
            excludeOtherFirst,
            splitMinorOther: true,
            minorOtherVotes,
          },
          baselineYear
        );

      return {
        ...e,
        currentParty: party,
        margin,
        primaryShares,
        twoCandidateShares,
        liveSummary,
        usedFlows,
      };
    });
  }, [
    baseElectorates,
    basePreferenceMap,
    baselineYear,
    globalPartySwings,
    regionalPartySwings,
    seatPartySwings,
    globalTransfers,
    regionalTransfers,
    seatTransfers,
    customOverrides,
    liveVecSnapshot,
    activePresetId,
    excludeOtherFirst,
    isLiveVecPrimariesActive,
  ]);

  const selectedElectorate = useMemo(() => {
    if (!selectedId) return null;
    return simulatedElectorates.find((e) => e.id === selectedId) || null;
  }, [selectedId, simulatedElectorates]);

  // Active 7-party swings for current scope (Seat > Region > Global)
  const currentActivePartySwings = useMemo<PartySwings>(() => {
    if (selectedId) {
      if (seatPartySwings[selectedId]) return seatPartySwings[selectedId];
      const seatObj = baseElectorates.find((e) => e.id === selectedId);
      if (seatObj && regionalPartySwings[seatObj.region]) {
        return regionalPartySwings[seatObj.region];
      }
    }
    if (selectedRegionId && regionalPartySwings[selectedRegionId]) {
      return regionalPartySwings[selectedRegionId];
    }
    return globalPartySwings;
  }, [
    selectedId,
    selectedRegionId,
    seatPartySwings,
    regionalPartySwings,
    globalPartySwings,
    baseElectorates,
  ]);

  // Active merged PreferenceModelDeltas for UI widgets (Sankey or Matrix)
  const currentActivePreferenceDeltas = useMemo<PreferenceModelDeltas>(() => {
    const seatObj = selectedId ? baseElectorates.find((e) => e.id === selectedId) : null;
    const regionKey = seatObj?.region || selectedRegionId;

    const mergedTransfers = mergeTransferMaps(
      globalTransfers,
      regionKey ? regionalTransfers[regionKey] : undefined,
      selectedId ? seatTransfers[selectedId] : undefined
    );

    const primaryDeltas = seatObj
      ? {
          ALP: currentActivePartySwings.ALP || 0,
          COALITION: getCoalitionSwingForSeat(seatObj, currentActivePartySwings),
          GRN: currentActivePartySwings.GRN || 0,
          VS: currentActivePartySwings.VS || 0,
          ON: currentActivePartySwings.ON || 0,
          OTH: currentActivePartySwings.IND || 0,
        }
      : mapSwingsToPrimaryDeltas(currentActivePartySwings, 'WEIGHTED', baselineYear);

    return {
      primaryDeltas,
      transferOverrides: mergedTransfers,
    };
  }, [
    selectedId,
    selectedRegionId,
    baseElectorates,
    baselineYear,
    currentActivePartySwings,
    globalTransfers,
    regionalTransfers,
    seatTransfers,
  ]);

  // Switch active election baseline ('2022' vs bundled '2026' VEC counts)
  const handleChangeBaselineYear = (nextYear: BaselineYear) => {
    if (nextYear === baselineYear) return;
    globalPartySwingsRef.current = INITIAL_PARTY_SWINGS;
    setGlobalPartySwings(INITIAL_PARTY_SWINGS);
    setRegionalPartySwings({});
    setSeatPartySwings({});
    globalTransfersRef.current = {};
    setGlobalTransfers({});
    setRegionalTransfers({});
    setSeatTransfers({});
    setCustomOverrides({});
    setIsLiveVecPrimariesActive(false);
    setBaselineYear(nextYear);
    setActivePresetId(nextYear === '2026' ? 'election_2026' : 'current_parliament');
  };

  // Reset all swings/transfers/overrides on active baseline
  const handleResetAll = () => {
    globalPartySwingsRef.current = INITIAL_PARTY_SWINGS;
    setGlobalPartySwings(INITIAL_PARTY_SWINGS);
    setRegionalPartySwings({});
    setSeatPartySwings({});
    globalTransfersRef.current = {};
    setGlobalTransfers({});
    setRegionalTransfers({});
    setSeatTransfers({});
    setCustomOverrides({});
    setActivePresetId(baselineYear === '2026' ? 'election_2026' : 'current_parliament');
    setIsLiveVecPrimariesActive(false);
    setSelectedRegionId(null);
    setSelectedId(null);
    setPaintBrushParty(null);
  };

  // Update 7-party swings for active scope with hierarchical shift propagation
  const handleUpdateCurrentPartySwings = (newSwings: PartySwings) => {
    const shiftSwingsByDelta = (base: PartySwings, delta: PartySwings): PartySwings => {
      const shifted: PartySwings = { ...base };
      SLIDER_PARTIES.forEach((p) => {
        const nextVal = (base[p] || 0) + (delta[p] || 0);
        shifted[p] = Math.max(-100, Math.min(100, Number(nextVal.toFixed(1))));
      });
      return shifted;
    };

    if (selectedId) {
      setSeatPartySwings((prev) => ({
        ...prev,
        [selectedId]: newSwings,
      }));
    } else if (selectedRegionId) {
      const prevRegionSwings =
        regionalPartySwings[selectedRegionId] || globalPartySwingsRef.current;
      const delta: PartySwings = { ...INITIAL_PARTY_SWINGS };
      SLIDER_PARTIES.forEach((p) => {
        delta[p] = (newSwings[p] || 0) - (prevRegionSwings[p] || 0);
      });

      setRegionalPartySwings((prev) => ({
        ...prev,
        [selectedRegionId]: newSwings,
      }));

      setSeatPartySwings((prev) => {
        const keys = Object.keys(prev);
        if (keys.length === 0) return prev;
        let changed = false;
        const next = { ...prev };
        keys.forEach((seatId) => {
          const seatObj = baseElectorates.find((e) => e.id === seatId);
          if (seatObj?.region === selectedRegionId) {
            next[seatId] = shiftSwingsByDelta(prev[seatId], delta);
            changed = true;
          }
        });
        return changed ? next : prev;
      });
    } else {
      const prevGlobal = globalPartySwingsRef.current;
      const delta: PartySwings = { ...INITIAL_PARTY_SWINGS };
      SLIDER_PARTIES.forEach((p) => {
        delta[p] = (newSwings[p] || 0) - (prevGlobal[p] || 0);
      });

      globalPartySwingsRef.current = newSwings;
      setGlobalPartySwings(newSwings);

      setRegionalPartySwings((prev) => {
        const keys = Object.keys(prev);
        if (keys.length === 0) return prev;
        const next: Record<string, PartySwings> = {};
        keys.forEach((regId) => {
          next[regId] = shiftSwingsByDelta(prev[regId], delta);
        });
        return next;
      });

      setSeatPartySwings((prev) => {
        const keys = Object.keys(prev);
        if (keys.length === 0) return prev;
        const next: Record<string, PartySwings> = {};
        keys.forEach((seatId) => {
          next[seatId] = shiftSwingsByDelta(prev[seatId], delta);
        });
        return next;
      });
    }

    setActivePresetId(null);
  };

  const handleResetCurrentPartySwings = () => {
    if (selectedId) {
      setSeatPartySwings((prev) => {
        const copy = { ...prev };
        delete copy[selectedId];
        return copy;
      });
    } else if (selectedRegionId) {
      setRegionalPartySwings((prev) => {
        const copy = { ...prev };
        delete copy[selectedRegionId];
        return copy;
      });
    } else {
      globalPartySwingsRef.current = INITIAL_PARTY_SWINGS;
      setGlobalPartySwings(INITIAL_PARTY_SWINGS);
      setRegionalPartySwings({});
      setSeatPartySwings({});
      setIsLiveVecPrimariesActive(false);
    }
    setActivePresetId(null);
  };

  // Apply unified preset to active scope (District > Region > Statewide)
  const handleApplyPresetState = (state: UnifiedScenarioState, presetId: string) => {
    if (selectedId) {
      const seatObj = baseElectorates.find((e) => e.id === selectedId);
      const regionKey = seatObj?.region || selectedRegionId;
      const resolvedSwings =
        state.seatSwings?.[selectedId] ||
        (regionKey && state.regionalSwings?.[regionKey]) ||
        state.globalSwings;

      setSeatPartySwings((prev) => ({
        ...prev,
        [selectedId]: resolvedSwings,
      }));

      const resolvedTransfers = mergeTransferMaps(
        state.globalTransfers,
        regionKey ? state.regionalTransfers?.[regionKey] : undefined,
        state.seatTransfers?.[selectedId]
      );
      setSeatTransfers((prev) => {
        const next = { ...prev };
        if (Object.keys(resolvedTransfers).length > 0) {
          next[selectedId] = resolvedTransfers;
        } else {
          delete next[selectedId];
        }
        return next;
      });

      if (state.seatOverrides?.[selectedId]) {
        setCustomOverrides((prev) => ({
          ...prev,
          [selectedId]: state.seatOverrides![selectedId],
        }));
      }
    } else if (selectedRegionId) {
      const resolvedRegSwings =
        state.regionalSwings?.[selectedRegionId] || state.globalSwings;
      setRegionalPartySwings((prev) => ({
        ...prev,
        [selectedRegionId]: resolvedRegSwings,
      }));

      setSeatPartySwings((prev) => {
        const next = { ...prev };
        baseElectorates.filter((e) => e.region === selectedRegionId).forEach((s) => {
          if (state.seatSwings?.[s.id]) {
            next[s.id] = state.seatSwings[s.id];
          } else {
            delete next[s.id];
          }
        });
        return next;
      });

      const resolvedRegTransfers = mergeTransferMaps(
        state.globalTransfers,
        state.regionalTransfers?.[selectedRegionId]
      );
      setRegionalTransfers((prev) => {
        const next = { ...prev };
        if (Object.keys(resolvedRegTransfers).length > 0) {
          next[selectedRegionId] = resolvedRegTransfers;
        } else {
          delete next[selectedRegionId];
        }
        return next;
      });

      if (state.seatOverrides) {
        setCustomOverrides((prev) => {
          const next = { ...prev };
          baseElectorates.filter((e) => e.region === selectedRegionId).forEach((s) => {
            if (state.seatOverrides?.[s.id]) {
              next[s.id] = state.seatOverrides[s.id];
            } else {
              delete next[s.id];
            }
          });
          return next;
        });
      }
    } else {
      if (presetId !== 'live_vec_primaries' && presetId !== 'live_vec_2cp') {
        setBaselineYear(state.baselineYear || '2022');
      }
      globalPartySwingsRef.current = state.globalSwings;
      setGlobalPartySwings(state.globalSwings);
      setRegionalPartySwings(state.regionalSwings || {});
      setSeatPartySwings(state.seatSwings || {});

      const nextGlobalTransfers = state.globalTransfers || {};
      globalTransfersRef.current = nextGlobalTransfers;
      setGlobalTransfers(nextGlobalTransfers);
      setRegionalTransfers(state.regionalTransfers || {});
      setSeatTransfers(state.seatTransfers || {});

      setCustomOverrides(state.seatOverrides || {});
    }

    setActivePresetId(presetId);
    setIsLiveVecPrimariesActive(presetId === 'live_vec_primaries');
  };

  // Scrape live 2026 VEC HTML pages and optionally apply Primaries or 2CP scenario
  const handleFetchLiveVec = async (targetScenario: 'primaries' | '2cp' | null = null) => {
    if (liveVecFetching) return;
    setLiveVecFetching(true);
    setLiveVecError(null);
    setLiveVecProgress({ done: 0, total: baseElectorates.length });

    try {
      const snapshot = await scrapeLive2026VecResults((done, total) => {
        setLiveVecProgress({ done, total });
      });
      setLiveVecSnapshot(snapshot);
      if (targetScenario === 'primaries' || activePresetId === 'live_vec_primaries') {
        handleApplyPresetState(
          buildLiveVecPrimariesScenarioState(snapshot, baselineYear),
          'live_vec_primaries'
        );
      } else if (targetScenario === '2cp' || activePresetId === 'live_vec_2cp') {
        handleApplyPresetState(
          buildLiveVec2cpScenarioState(snapshot, baselineYear),
          'live_vec_2cp'
        );
      }
    } catch (err: any) {
      setLiveVecError(err?.message || 'Unable to fetch live VEC HTML results.');
    } finally {
      setLiveVecFetching(false);
      setLiveVecProgress(null);
    }
  };

  const handleLoadLiveVecPrimaries = () => {
    if (liveVecSnapshot && Object.keys(liveVecSnapshot.seats).length > 0) {
      handleApplyPresetState(
        buildLiveVecPrimariesScenarioState(liveVecSnapshot, baselineYear),
        'live_vec_primaries'
      );
    } else {
      void handleFetchLiveVec('primaries');
    }
  };

  const handleLoadLiveVec2cp = () => {
    if (liveVecSnapshot && Object.keys(liveVecSnapshot.seats).length > 0) {
      handleApplyPresetState(
        buildLiveVec2cpScenarioState(liveVecSnapshot, baselineYear),
        'live_vec_2cp'
      );
    } else {
      void handleFetchLiveVec('2cp');
    }
  };

  // Bidirectional Sankey Primary Drag -> Updates Active 7-Party Swings
  const mapPrimaryGroupDeltaToSwings = (
    baseSwings: PartySwings,
    deltas: Partial<Record<PartyGroup, number>>
  ): PartySwings => {
    const next: PartySwings = { ...baseSwings };
    const seatObj = selectedId ? baseElectorates.find((e) => e.id === selectedId) : null;
    const baseShares = getBaselineStatewideShares(baselineYear);
    const totalCoalBase = (baseShares.LIB || 0) + (baseShares.NAT || 0) || 1;

    (Object.entries(deltas) as [PartyGroup, number][]).forEach(([group, val]) => {
      const rounded = Math.max(-100, Math.min(100, Number(val.toFixed(1))));
      if (group === 'ALP') next.ALP = rounded;
      else if (group === 'GRN') next.GRN = rounded;
      else if (group === 'VS') next.VS = rounded;
      else if (group === 'ON') next.ON = rounded;
      else if (group === 'OTH') next.IND = rounded;
      else if (group === 'COALITION') {
        if (seatObj) {
          if (seatObj.coalitionContest === 'BOTH' && seatObj.originalParty !== 'LIB' && seatObj.originalParty !== 'NAT') {
            next.LIB = rounded;
            next.NAT = rounded;
          } else if (getCoalitionPartyForSeat(seatObj) === 'NAT') {
            next.NAT = rounded;
          } else {
            next.LIB = rounded;
          }
        } else {
          next.LIB = Number(((rounded * (baseShares.LIB || 0)) / totalCoalBase).toFixed(1));
          next.NAT = Number((rounded - next.LIB).toFixed(1));
        }
      }
    });

    return next;
  };

  const handleUpdatePrimaryDelta = (party: PartyGroup, deltaPct: number) => {
    const nextSwings = mapPrimaryGroupDeltaToSwings(currentActivePartySwings, {
      [party]: deltaPct,
    });
    handleUpdateCurrentPartySwings(nextSwings);
  };

  const handleBatchUpdatePrimaryDeltas = (deltas: Partial<Record<PartyGroup, number>>) => {
    const nextSwings = mapPrimaryGroupDeltaToSwings(currentActivePartySwings, deltas);
    handleUpdateCurrentPartySwings(nextSwings);
  };

  // Transfer Flow Row/Cell Handlers (Shared between Matrix and District Sankey)
  const clearRowFromTransferMap = (
    prevMap: Record<string, TransferOverridesMap>,
    fromParty: PartyGroup,
    regionFilter?: string
  ): Record<string, TransferOverridesMap> => {
    const keys = Object.keys(prevMap);
    if (keys.length === 0) return prevMap;
    let changed = false;
    const next: Record<string, TransferOverridesMap> = { ...prevMap };
    keys.forEach((key) => {
      if (regionFilter) {
        const seatObj = baseElectorates.find((e) => e.id === key);
        if (seatObj?.region !== regionFilter) return;
      }
      if (prevMap[key]?.[fromParty]) {
        const updated = { ...prevMap[key] };
        delete updated[fromParty];
        if (Object.keys(updated).length > 0) {
          next[key] = updated;
        } else {
          delete next[key];
        }
        changed = true;
      }
    });
    return changed ? next : prevMap;
  };

  const handleUpdateTransferRow = (fromParty: PartyGroup, nextFlow: PartyTransferFlow) => {
    const cleanRow: Partial<PartyTransferFlow> = { ...nextFlow };
    if (fromParty === 'ALP') delete cleanRow.toALP;
    if (fromParty === 'COALITION') delete cleanRow.toCoalition;
    if (fromParty === 'GRN') delete cleanRow.toGreens;
    if (fromParty === 'VS') delete cleanRow.toVicSocialists;
    if (fromParty === 'ON') delete cleanRow.toOneNation;
    if (fromParty === 'OTH') delete cleanRow.toOther;

    if (selectedId) {
      setSeatTransfers((prev) => ({
        ...prev,
        [selectedId]: {
          ...(prev[selectedId] || {}),
          [fromParty]: cleanRow,
        },
      }));
    } else if (selectedRegionId) {
      setRegionalTransfers((prev) => ({
        ...prev,
        [selectedRegionId]: {
          ...(prev[selectedRegionId] || {}),
          [fromParty]: cleanRow,
        },
      }));
      setSeatTransfers((prev) => clearRowFromTransferMap(prev, fromParty, selectedRegionId));
    } else {
      const nextGlobal: TransferOverridesMap = {
        ...globalTransfersRef.current,
        [fromParty]: cleanRow,
      };
      globalTransfersRef.current = nextGlobal;
      setGlobalTransfers(nextGlobal);
      setRegionalTransfers((prev) => clearRowFromTransferMap(prev, fromParty));
      setSeatTransfers((prev) => clearRowFromTransferMap(prev, fromParty));
    }
    setActivePresetId(null);
  };

  const handleUpdateTransferFlow = (
    fromParty: PartyGroup,
    toParty: PartyGroup,
    newPct: number
  ) => {
    const keyMap: Record<PartyGroup, keyof PartyTransferFlow> = {
      ALP: 'toALP',
      COALITION: 'toCoalition',
      GRN: 'toGreens',
      VS: 'toVicSocialists',
      ON: 'toOneNation',
      OTH: 'toOther',
    };
    const targetKey = keyMap[toParty];

    const updater = (current: TransferOverridesMap): TransferOverridesMap => ({
      ...current,
      [fromParty]: {
        ...(current[fromParty] || {}),
        [targetKey]: newPct,
      },
    });

    if (selectedId) {
      setSeatTransfers((prev) => ({
        ...prev,
        [selectedId]: updater(prev[selectedId] || currentActivePreferenceDeltas.transferOverrides),
      }));
    } else if (selectedRegionId) {
      setRegionalTransfers((prev) => ({
        ...prev,
        [selectedRegionId]: updater(
          prev[selectedRegionId] || currentActivePreferenceDeltas.transferOverrides
        ),
      }));
      setSeatTransfers((prev) => clearRowFromTransferMap(prev, fromParty, selectedRegionId));
    } else {
      const nextGlobal = updater(globalTransfersRef.current);
      globalTransfersRef.current = nextGlobal;
      setGlobalTransfers(nextGlobal);
      setRegionalTransfers((prev) => clearRowFromTransferMap(prev, fromParty));
      setSeatTransfers((prev) => clearRowFromTransferMap(prev, fromParty));
    }
    setActivePresetId(null);
  };

  const handleResetTransferRow = (fromParty: PartyGroup) => {
    if (selectedId) {
      setSeatTransfers((prev) => {
        if (!prev[selectedId]?.[fromParty]) return prev;
        const updated = { ...prev[selectedId] };
        delete updated[fromParty];
        const next = { ...prev };
        if (Object.keys(updated).length > 0) next[selectedId] = updated;
        else delete next[selectedId];
        return next;
      });
    } else if (selectedRegionId) {
      setRegionalTransfers((prev) => {
        if (!prev[selectedRegionId]?.[fromParty]) return prev;
        const updated = { ...prev[selectedRegionId] };
        delete updated[fromParty];
        const next = { ...prev };
        if (Object.keys(updated).length > 0) next[selectedRegionId] = updated;
        else delete next[selectedRegionId];
        return next;
      });
      setSeatTransfers((prev) => clearRowFromTransferMap(prev, fromParty, selectedRegionId));
    } else {
      const nextGlobal = { ...globalTransfersRef.current };
      delete nextGlobal[fromParty];
      globalTransfersRef.current = nextGlobal;
      setGlobalTransfers(nextGlobal);
      setRegionalTransfers((prev) => clearRowFromTransferMap(prev, fromParty));
      setSeatTransfers((prev) => clearRowFromTransferMap(prev, fromParty));
    }
    setActivePresetId(null);
  };

  const handleResetPreferenceFlows = () => {
    if (selectedId) {
      setSeatTransfers((prev) => {
        if (!prev[selectedId]) return prev;
        const copy = { ...prev };
        delete copy[selectedId];
        return copy;
      });
      setSeatPartySwings((prev) => {
        if (!prev[selectedId]) return prev;
        const copy = { ...prev };
        delete copy[selectedId];
        return copy;
      });
    } else if (selectedRegionId) {
      setRegionalTransfers((prev) => {
        const copy = { ...prev };
        delete copy[selectedRegionId];
        return copy;
      });
      setSeatTransfers((prev) => {
        const next = { ...prev };
        Object.keys(next).forEach((seatId) => {
          const seatObj = baseElectorates.find((e) => e.id === seatId);
          if (seatObj?.region === selectedRegionId) delete next[seatId];
        });
        return next;
      });
    } else {
      globalTransfersRef.current = {};
      setGlobalTransfers({});
      setRegionalTransfers({});
      setSeatTransfers({});
    }
    setExcludeOtherFirst(false);
    setActivePresetId(null);
  };

  // Manual Seat Overrides
  const handleOverrideSeat = (seatId: string, party: PartyCode | null) => {
    setCustomOverrides((prev) => {
      const copy = { ...prev };
      if (party === null) delete copy[seatId];
      else copy[seatId] = party;
      return copy;
    });
    setActivePresetId(null);
  };

  const handleSeatClick = (id: string) => {
    if (!id) {
      setSelectedId(null);
      return;
    }
    if (paintBrushParty) {
      handleOverrideSeat(id, paintBrushParty);
    } else {
      setSelectedId((prev) => (prev === id ? null : id));
    }
  };

  const handleClearOverrides = () => {
    setCustomOverrides({});
    setActivePresetId(null);
  };

  const customOverridesCount = Object.keys(customOverrides).length;

  const hasAnyModifications = useMemo(() => {
    const hasGlobalSwing = SLIDER_PARTIES.some(
      (p) => Math.abs(globalPartySwings[p] || 0) >= 0.1
    );
    const hasLocalSwing =
      Object.keys(regionalPartySwings).length > 0 ||
      Object.keys(seatPartySwings).length > 0;
    const hasTransfers =
      Object.keys(globalTransfers).length > 0 ||
      Object.keys(regionalTransfers).length > 0 ||
      Object.keys(seatTransfers).length > 0;
    return hasGlobalSwing || hasLocalSwing || hasTransfers || customOverridesCount > 0;
  }, [
    globalPartySwings,
    regionalPartySwings,
    seatPartySwings,
    globalTransfers,
    regionalTransfers,
    seatTransfers,
    customOverridesCount,
  ]);

  // Unified Scenario String & Summary
  const unifiedScenarioState = useMemo<UnifiedScenarioState>(
    () => ({
      baselineYear,
      globalSwings: globalPartySwings,
      regionalSwings: regionalPartySwings,
      seatSwings: seatPartySwings,
      globalTransfers,
      regionalTransfers,
      seatTransfers,
      seatOverrides: customOverrides,
    }),
    [
      baselineYear,
      globalPartySwings,
      regionalPartySwings,
      seatPartySwings,
      globalTransfers,
      regionalTransfers,
      seatTransfers,
      customOverrides,
    ]
  );

  const currentScenarioString = useMemo(
    () => encodeScenarioString(unifiedScenarioState),
    [unifiedScenarioState]
  );

  const scenarioSummaryText = useMemo(
    () => getScenarioSummary(unifiedScenarioState),
    [unifiedScenarioState]
  );

  // Parliamentary Seat Counts for Telemetry
  const parliamentaryCounts = useMemo(() => {
    let alp = 0;
    let coalition = 0;
    let grn = 0;
    let on = 0;
    let ind = 0;

    simulatedElectorates.forEach((e) => {
      if (e.currentParty === 'ALP') alp++;
      else if (e.currentParty === 'LIB' || e.currentParty === 'NAT') coalition++;
      else if (e.currentParty === 'GRN') grn++;
      else if (e.currentParty === 'ON') on++;
      else ind++;
    });

    const projectedGov =
      alp >= 45
        ? 'Labor Majority'
        : coalition >= 45
        ? 'Coalition Majority'
        : 'Hung Parliament';

    return {
      laborSeats: alp,
      coalitionSeats: coalition,
      greensSeats: grn,
      oneNationSeats: on,
      independentSeats: ind,
      projectedGovernment: projectedGov,
    };
  }, [simulatedElectorates]);

  const logMilestone = (
    triggerType: 'COPY_SCENARIO_STRING' | 'DOWNLOAD_TXT' | 'APPLY_PRESET'
  ) => {
    logImmediateMilestone({
      triggerType,
      simulatorMode: 'unified',
      userName: userName.trim(),
      laborSwing: currentActivePartySwings.ALP || 0,
      coalitionLibSwing: currentActivePartySwings.LIB || 0,
      coalitionNatSwing: currentActivePartySwings.NAT || 0,
      oneNationSwing: currentActivePartySwings.ON || 0,
      laborSeats: parliamentaryCounts.laborSeats,
      coalitionSeats: parliamentaryCounts.coalitionSeats,
      greensSeats: parliamentaryCounts.greensSeats,
      oneNationSeats: parliamentaryCounts.oneNationSeats,
      independentSeats: parliamentaryCounts.independentSeats,
      projectedGovernment: parliamentaryCounts.projectedGovernment,
      overridesCount: customOverridesCount,
      exportString: currentScenarioString,
      scenarioString: currentScenarioString,
    });
  };

  useEffect(() => {
    logSettledScenario({
      triggerType: 'SCENARIO_SETTLED',
      simulatorMode: 'unified',
      userName: userName.trim(),
      laborSwing: currentActivePartySwings.ALP || 0,
      coalitionLibSwing: currentActivePartySwings.LIB || 0,
      coalitionNatSwing: currentActivePartySwings.NAT || 0,
      oneNationSwing: currentActivePartySwings.ON || 0,
      laborSeats: parliamentaryCounts.laborSeats,
      coalitionSeats: parliamentaryCounts.coalitionSeats,
      greensSeats: parliamentaryCounts.greensSeats,
      oneNationSeats: parliamentaryCounts.oneNationSeats,
      independentSeats: parliamentaryCounts.independentSeats,
      projectedGovernment: parliamentaryCounts.projectedGovernment,
      overridesCount: customOverridesCount,
      exportString: currentScenarioString,
      scenarioString: currentScenarioString,
    });
  }, [
    userName,
    currentScenarioString,
    currentActivePartySwings,
    parliamentaryCounts,
    customOverridesCount,
  ]);

  const handleCopyScenarioString = () => {
    navigator.clipboard.writeText(currentScenarioString).then(() => {
      setCopiedFeedback(true);
      logMilestone('COPY_SCENARIO_STRING');
      setTimeout(() => setCopiedFeedback(false), 2000);
    });
  };

  const handleDownloadScenarioFile = () => {
    const blob = new Blob([currentScenarioString], {
      type: 'text/plain;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'vic-election-scenario.txt');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    logMilestone('DOWNLOAD_TXT');
    setFeedbackMessage({
      type: 'success',
      text: 'Downloaded unified VIC1 scenario file!',
    });
    setTimeout(() => setFeedbackMessage(null), 3500);
  };

  const handleApplyImportedScenario = (str: string) => {
    try {
      const decoded = decodeScenarioString(str);
      setBaselineYear(decoded.baselineYear || '2022');
      globalPartySwingsRef.current = decoded.globalSwings;
      setGlobalPartySwings(decoded.globalSwings);
      setRegionalPartySwings(decoded.regionalSwings || {});
      setSeatPartySwings(decoded.seatSwings || {});

      const nextGlobalTransfers = decoded.globalTransfers || {};
      globalTransfersRef.current = nextGlobalTransfers;
      setGlobalTransfers(nextGlobalTransfers);
      setRegionalTransfers(decoded.regionalTransfers || {});
      setSeatTransfers(decoded.seatTransfers || {});

      setCustomOverrides(decoded.seatOverrides || {});
      setActivePresetId(null);
      setIsLiveVecPrimariesActive(false);
      setImportScenarioInput('');
      setFeedbackMessage({
        type: 'success',
        text: 'Restored complete unified scenario state!',
      });
      setTimeout(() => setFeedbackMessage(null), 4000);
    } catch (err: any) {
      setFeedbackMessage({
        type: 'error',
        text: err?.message || 'Failed to parse VIC1 scenario string.',
      });
    }
  };

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) handleApplyImportedScenario(content);
    };
    reader.onerror = () => {
      setFeedbackMessage({ type: 'error', text: 'Failed to read uploaded file.' });
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="h-screen overflow-hidden bg-[#0A0C10] text-[#E0E0E0] font-sans selection:bg-white/10 selection:text-white flex flex-col">
      {/* COMPACT GLOBAL HEADER */}
      <header className="shrink-0 w-full px-3 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#0D1017]/95">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded bg-white/5 border border-white/10 flex items-center justify-center text-white shrink-0">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width={18}
              height={18}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="stroke-[1.5]"
            >
              <path d="M10.5 10.5 12 9v6m-2 0h4" />
              <path d="M5 7c0-1.1.9-2 2-2h10a2 2 0 0 1 2 2v12H5V7Z" />
              <path d="M22 19H2" />
            </svg>
          </div>
          <div className="flex flex-col min-w-0">
            <h1 className="serif text-white text-xl sm:text-2xl tracking-tight leading-none truncate">
              Victorian Election Simulator
            </h1>
            <p className="text-[11px] text-slate-400 font-sans mt-1 truncate">
              Created by cluelessness.net
            </p>
          </div>
        </div>

        {/* Global Control Buttons */}
        <div className="flex items-center gap-2 overflow-x-auto max-w-full min-w-0 pb-0.5 sm:pb-0 touch-pan-x">
          {(() => {
            const lastFetchLabel = liveVecSnapshot
              ? new Date(liveVecSnapshot.fetchedAt).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                  hour12: false,
                })
              : null;

            return (
              <button
                type="button"
                id="btn-fetch-live-vec"
                disabled={liveVecFetching}
                onClick={() => void handleFetchLiveVec(null)}
                title={
                  liveVecError
                    ? `Live VEC sync error: ${liveVecError} (click to retry)`
                    : liveVecSnapshot
                    ? `Re-fetch live 2026 VEC HTML counts (last fetched ${new Date(liveVecSnapshot.fetchedAt).toLocaleTimeString()})`
                    : 'Fetch live 2026 VEC election-night HTML results'
                }
                className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded border transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-80 disabled:cursor-wait ${
                  liveVecError && !liveVecSnapshot
                    ? 'text-rose-300 hover:text-rose-200 bg-rose-500/10 hover:bg-rose-500/20 border-rose-500/30'
                    : liveVecSnapshot
                    ? 'text-emerald-300 hover:text-emerald-200 bg-emerald-500/10 hover:bg-emerald-500/20 border-emerald-500/30 hover:border-emerald-400/50'
                    : 'text-emerald-300 hover:text-emerald-200 bg-emerald-500/10 hover:bg-emerald-500/20 border-emerald-500/25 hover:border-emerald-500/40'
                }`}
              >
                {liveVecFetching ? (
                  <RefreshCw size={12} className="text-emerald-400 animate-spin shrink-0" />
                ) : (
                  <Radio size={12} className={liveVecError && !liveVecSnapshot ? 'text-rose-400 shrink-0' : 'text-emerald-400 shrink-0'} />
                )}
                <span className="font-mono tabular-nums">
                  {liveVecFetching
                    ? liveVecProgress
                      ? `Syncing ${liveVecProgress.done}/${liveVecProgress.total}`
                      : 'Syncing VEC...'
                    : lastFetchLabel
                    ? `Live VEC · ${lastFetchLabel}`
                    : liveVecError
                    ? 'Live VEC · Retry'
                    : 'Fetch Live VEC'}
                </span>
              </button>
            );
          })()}

          <button
            type="button"
            id="btn-open-share-restore"
            onClick={() => setIsShareModalOpen(true)}
            className="flex items-center gap-1.5 text-xs font-semibold text-teal-300 hover:text-teal-200 bg-teal-500/10 hover:bg-teal-500/20 border border-teal-500/25 hover:border-teal-500/40 px-3 py-1.5 rounded transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Share2 size={13} className="text-teal-400" />
            <span>Share &amp; Restore</span>
          </button>

          <button
            type="button"
            id="btn-open-settings"
            onClick={openSettings}
            title={
              userName
                ? `Snapshot attribution: scenario set by ${userName}`
                : 'Configure your name for snapshot downloads'
            }
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-200 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 px-3 py-1.5 rounded transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Settings
              size={13}
              className={userName ? 'text-amber-400' : 'text-slate-400'}
            />
            <span className="max-w-[130px] truncate">{userName ? userName : 'Settings'}</span>
          </button>

          <button
            type="button"
            onClick={() => handleOpenGuide('quickstart')}
            id="btn-open-user-guide"
            className="flex items-center gap-1.5 text-xs font-semibold text-amber-300 hover:text-amber-200 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/25 hover:border-amber-500/40 px-3 py-1.5 rounded transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0"
          >
            <BookOpen size={13} className="text-amber-400" />
            <span>How to Use</span>
          </button>

          <button
            type="button"
            onClick={handleResetAll}
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 px-3 py-1.5 rounded transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0"
          >
            <RefreshCw size={12} />
            <span>Reset Baseline</span>
          </button>
        </div>
      </header>

      {/* INDEPENDENTLY SCROLLABLE SPLIT WORKSPACE */}
      <main className="flex-1 min-h-0 flex flex-col overflow-hidden p-2.5 sm:p-4">
        <SplitPane
          primaryPane={
            <div className="flex flex-col gap-4 pb-4">
              <ParliamentBalanceBar electorates={simulatedElectorates} />

              <ElectorateMap
                electorates={simulatedElectorates}
                baselineYear={baselineYear}
                selectedId={selectedId}
                onSelect={handleSeatClick}
                hoveredId={hoveredId}
                onHover={setHoveredId}
                paintBrushParty={paintBrushParty}
                onPaintBrushPartyChange={setPaintBrushParty}
                selectedRegionId={selectedRegionId}
                onSelectRegion={setSelectedRegionId}
                onOpenGuide={handleOpenGuide}
              />

              <ParliamentHemicycle
                electorates={simulatedElectorates}
                baselineYear={baselineYear}
                selectedId={selectedId}
                onSelect={handleSeatClick}
                hoveredId={hoveredId}
                onHover={setHoveredId}
                customOverridesCount={customOverridesCount}
                onClearOverrides={handleClearOverrides}
                onOpenGuide={handleOpenGuide}
              />

              <ElectorateList
                electorates={simulatedElectorates}
                selectedId={selectedId}
                onSelect={handleSeatClick}
                hoveredId={hoveredId}
                onHover={setHoveredId}
                onOpenGuide={handleOpenGuide}
              />

              <footer className="pt-2 pb-1 flex items-center justify-center text-[11px] text-slate-600 font-sans">
                <p>© {new Date().getFullYear()} cluelessness.net</p>
              </footer>
            </div>
          }
          secondaryPane={
            <div className="flex flex-col gap-4 pb-4">
              <ScenarioControls
                onOpenGuide={handleOpenGuide}
                baselineYear={baselineYear}
                onChangeBaselineYear={handleChangeBaselineYear}
                electorates={simulatedElectorates}
                selectedRegionId={selectedRegionId}
                onSelectRegion={setSelectedRegionId}
                selectedSeatId={selectedId}
                onClearSeatSelection={() => setSelectedId(null)}
                activePresetId={activePresetId}
                customOverridesCount={customOverridesCount}
                hasAnyModifications={hasAnyModifications}
                onClearOverrides={handleClearOverrides}
                onResetAll={handleResetAll}
                onApplyPresetState={handleApplyPresetState}
                partySwings={currentActivePartySwings}
                onUpdatePartySwings={handleUpdateCurrentPartySwings}
                onResetPartySwings={handleResetCurrentPartySwings}
                preferenceDeltas={currentActivePreferenceDeltas}
                onUpdatePrimaryDelta={handleUpdatePrimaryDelta}
                onBatchUpdatePrimaryDeltas={handleBatchUpdatePrimaryDeltas}
                onUpdateTransferFlow={handleUpdateTransferFlow}
                onUpdateTransferRow={handleUpdateTransferRow}
                onResetTransferRow={handleResetTransferRow}
                onResetPreferenceFlows={handleResetPreferenceFlows}
                liveVecSnapshot={liveVecSnapshot}
                liveVecFetching={liveVecFetching}
                liveVecProgress={liveVecProgress}
                liveVecError={liveVecError}
                onLoadLiveVecPrimaries={handleLoadLiveVecPrimaries}
                onLoadLiveVec2cp={handleLoadLiveVec2cp}
                isLiveVecPrimariesActive={isLiveVecPrimariesActive}
                excludeOtherFirst={excludeOtherFirst}
                onToggleExcludeOtherFirst={setExcludeOtherFirst}
                sankeyAutoRebalance={sankeyAutoRebalance}
                onToggleSankeyAutoRebalance={setSankeyAutoRebalance}
              />

              <ElectorateDetail
                electorate={selectedElectorate}
                baselineYear={baselineYear}
                customOverrides={customOverrides}
                onOverrideSeat={handleOverrideSeat}
                onClearSeatSelection={() => setSelectedId(null)}
                selectedRegionId={selectedRegionId}
                onClearRegionSelection={() => setSelectedRegionId(null)}
                electorates={simulatedElectorates}
                onSelectSeat={handleSeatClick}
                onOpenGuide={handleOpenGuide}
                liveVecSnapshot={liveVecSnapshot}
                liveVecFetching={liveVecFetching}
                onFetchLiveVec={() => void handleFetchLiveVec()}
              />
            </div>
          }
        />
      </main>

      {/* UNIFIED SHARE & RESTORE MODAL */}
      <ShareRestoreModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        onOpenGuide={handleOpenGuide}
        currentScenarioString={currentScenarioString}
        scenarioSummaryText={scenarioSummaryText}
        importScenarioInput={importScenarioInput}
        setImportScenarioInput={setImportScenarioInput}
        onCopyScenarioString={handleCopyScenarioString}
        copiedFeedback={copiedFeedback}
        onDownloadScenarioFile={handleDownloadScenarioFile}
        onApplyImportedScenario={handleApplyImportedScenario}
        onFileUpload={handleFileUpload}
        feedbackMessage={feedbackMessage}
      />

      {/* SNAPSHOT SETTINGS MODAL */}
      <SettingsModal />

      {/* INTERACTIVE USER GUIDE MODAL */}
      <UserGuideModal
        isOpen={showGuideModal}
        onClose={() => setShowGuideModal(false)}
        initialTab={guideModalTab}
      />
    </div>
  );
}
