/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo, useEffect, useRef, ChangeEvent } from 'react';
import {
  ELECTORATES_DATA,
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
import { RefreshCw, BookOpen, Share2, Settings } from 'lucide-react';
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
  simulateElectorateWithPreferences,
} from './utils/preferenceEngine';
import {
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
  coalitionMode: 'LIB' | 'NAT' | 'WEIGHTED'
): Record<PartyGroup, number> {
  const libSwing = swings.LIB || 0;
  const natSwing = swings.NAT || 0;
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
    coalSwing = Number(((libSwing * 29.8 + natSwing * 4.7) / 34.5).toFixed(1));
  }

  return {
    ALP: Number((swings.ALP || 0).toFixed(1)),
    COALITION: Number(coalSwing.toFixed(1)),
    GRN: Number((swings.GRN || 0).toFixed(1)),
    ON: Number((swings.ON || 0).toFixed(1)),
    OTH: Number((swings.IND || 0).toFixed(1)),
  };
}

function SimulatorWorkspace() {
  const { userName, openSettings } = useSnapshotSettings();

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
  const [activePresetId, setActivePresetId] = useState<string | null>('current_parliament');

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

  const handleOpenGuide = (tab: GuideTab = 'quickstart') => {
    setGuideModalTab(tab);
    setShowGuideModal(true);
  };

  // Single Unified Instant-Runoff Evaluation Pipeline across all 88 seats
  const simulatedElectorates = useMemo(() => {
    return ELECTORATES_DATA.map((e) => {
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
          ON: activeSwings.ON || 0,
          OTH: activeSwings.IND || 0,
        },
        transferOverrides: mergedTransfers,
      };

      const { party, margin, primaryShares } = simulateElectorateWithPreferences(
        e,
        unifiedDeltas,
        {},
        {},
        customOverrides
      );

      return {
        ...e,
        currentParty: party,
        margin,
        primaryShares,
      };
    });
  }, [
    globalPartySwings,
    regionalPartySwings,
    seatPartySwings,
    globalTransfers,
    regionalTransfers,
    seatTransfers,
    customOverrides,
  ]);

  const selectedElectorate = useMemo(() => {
    if (!selectedId) return null;
    return simulatedElectorates.find((e) => e.id === selectedId) || null;
  }, [selectedId, simulatedElectorates]);

  // Active 6-party swings for current scope (Seat > Region > Global)
  const currentActivePartySwings = useMemo<PartySwings>(() => {
    if (selectedId) {
      if (seatPartySwings[selectedId]) return seatPartySwings[selectedId];
      const seatObj = ELECTORATES_DATA.find((e) => e.id === selectedId);
      if (seatObj && regionalPartySwings[seatObj.region]) {
        return regionalPartySwings[seatObj.region];
      }
    }
    if (selectedRegionId && regionalPartySwings[selectedRegionId]) {
      return regionalPartySwings[selectedRegionId];
    }
    return globalPartySwings;
  }, [selectedId, selectedRegionId, seatPartySwings, regionalPartySwings, globalPartySwings]);

  // Active merged PreferenceModelDeltas for UI widgets (Sankey or Matrix)
  const currentActivePreferenceDeltas = useMemo<PreferenceModelDeltas>(() => {
    const seatObj = selectedId ? ELECTORATES_DATA.find((e) => e.id === selectedId) : null;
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
          ON: currentActivePartySwings.ON || 0,
          OTH: currentActivePartySwings.IND || 0,
        }
      : mapSwingsToPrimaryDeltas(currentActivePartySwings, 'WEIGHTED');

    return {
      primaryDeltas,
      transferOverrides: mergedTransfers,
    };
  }, [
    selectedId,
    selectedRegionId,
    currentActivePartySwings,
    globalTransfers,
    regionalTransfers,
    seatTransfers,
  ]);

  // Reset all state to 2022 baseline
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
    setActivePresetId('current_parliament');
    setSelectedRegionId(null);
    setSelectedId(null);
    setPaintBrushParty(null);
  };

  // Update 6-party swings for active scope with hierarchical shift propagation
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
          const seatObj = ELECTORATES_DATA.find((e) => e.id === seatId);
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
    }
    setActivePresetId(null);
  };

  // Apply unified preset to active scope (District > Region > Statewide)
  const handleApplyPresetState = (state: UnifiedScenarioState, presetId: string) => {
    if (selectedId) {
      const seatObj = ELECTORATES_DATA.find((e) => e.id === selectedId);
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
        ELECTORATES_DATA.filter((e) => e.region === selectedRegionId).forEach((s) => {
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
          ELECTORATES_DATA.filter((e) => e.region === selectedRegionId).forEach((s) => {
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
  };

  // Bidirectional Sankey Primary Drag -> Updates Active 6-Party Swings
  const mapPrimaryGroupDeltaToSwings = (
    baseSwings: PartySwings,
    deltas: Partial<Record<PartyGroup, number>>
  ): PartySwings => {
    const next: PartySwings = { ...baseSwings };
    const seatObj = selectedId ? ELECTORATES_DATA.find((e) => e.id === selectedId) : null;

    (Object.entries(deltas) as [PartyGroup, number][]).forEach(([group, val]) => {
      const rounded = Math.max(-100, Math.min(100, Number(val.toFixed(1))));
      if (group === 'ALP') next.ALP = rounded;
      else if (group === 'GRN') next.GRN = rounded;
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
          next.LIB = Number(((rounded * 29.8) / 34.5).toFixed(1));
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
        const seatObj = ELECTORATES_DATA.find((e) => e.id === key);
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
          const seatObj = ELECTORATES_DATA.find((e) => e.id === seatId);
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
      globalSwings: globalPartySwings,
      regionalSwings: regionalPartySwings,
      seatSwings: seatPartySwings,
      globalTransfers,
      regionalTransfers,
      seatTransfers,
      seatOverrides: customOverrides,
    }),
    [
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
              />

              <ElectorateDetail
                electorate={selectedElectorate}
                customOverrides={customOverrides}
                onOverrideSeat={handleOverrideSeat}
                onClearSeatSelection={() => setSelectedId(null)}
                selectedRegionId={selectedRegionId}
                onClearRegionSelection={() => setSelectedRegionId(null)}
                electorates={simulatedElectorates}
                onSelectSeat={handleSeatClick}
                onOpenGuide={handleOpenGuide}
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
