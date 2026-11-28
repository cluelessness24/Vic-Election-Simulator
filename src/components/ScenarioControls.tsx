/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import { PartyCode, Electorate, REGIONS } from '../data';
import { GlobalScenariosBar } from './GlobalScenariosBar';
import { PartySwingBar } from './PartySwingBar';
import { PreferenceSankey } from './PreferenceSankey';
import { PreferenceDistributionMatrix } from './PreferenceDistributionMatrix';
import {
  PartyGroup,
  PartyTransferFlow,
  PreferenceModelDeltas,
  computeAdjustedTransferFlows,
  getScopeBaselineData,
  runInstantRunoff,
} from '../utils/preferenceEngine';
import { PartySwings } from '../types/simulator';
import { UnifiedScenarioState } from '../utils/scenarioString';
import { SectionHeaderActions } from './SectionHeaderActions';
import { GuideTab } from './UserGuideModal';
import type { LiveVecSnapshot } from '../services/vecLiveScraper';
import { Radio } from 'lucide-react';

interface ScenarioControlsProps {
  onOpenGuide?: (tab: GuideTab) => void;

  // Scope & Global Overrides
  electorates: (Electorate & { currentParty: PartyCode; margin: number })[];
  selectedRegionId: string | null;
  onSelectRegion: (regionId: string | null) => void;
  selectedSeatId: string | null;
  onClearSeatSelection?: () => void;
  activePresetId: string | null;
  customOverridesCount: number;
  hasAnyModifications: boolean;
  onClearOverrides: () => void;
  onResetAll: () => void;
  onApplyPresetState: (state: UnifiedScenarioState, presetId: string) => void;

  // Unified 6-Party Primary Swings
  partySwings: PartySwings;
  onUpdatePartySwings: (swings: PartySwings) => void;
  onResetPartySwings: () => void;

  // Unified Preference Deltas & Transfer Overrides
  preferenceDeltas: PreferenceModelDeltas;
  onUpdatePrimaryDelta: (party: PartyGroup, deltaPct: number) => void;
  onBatchUpdatePrimaryDeltas?: (deltas: Partial<Record<PartyGroup, number>>) => void;
  onUpdateTransferFlow: (fromParty: PartyGroup, toParty: PartyGroup, newPct: number) => void;
  onUpdateTransferRow: (fromParty: PartyGroup, nextFlow: PartyTransferFlow) => void;
  onResetTransferRow: (fromParty: PartyGroup) => void;
  onResetPreferenceFlows: () => void;

  // Live 2026 VEC Scraper
  liveVecSnapshot: LiveVecSnapshot | null;
  liveVecFetching: boolean;
  liveVecProgress: { done: number; total: number } | null;
  liveVecError: string | null;
  onLoadLiveVecPrimaries: () => void;
  onLoadLiveVec2cp: () => void;
}

export const ScenarioControls: React.FC<ScenarioControlsProps> = ({
  onOpenGuide,
  electorates,
  selectedRegionId,
  onSelectRegion,
  selectedSeatId,
  onClearSeatSelection,
  activePresetId,
  customOverridesCount,
  hasAnyModifications,
  onClearOverrides,
  onResetAll,
  onApplyPresetState,
  partySwings,
  onUpdatePartySwings,
  onResetPartySwings,
  preferenceDeltas,
  onUpdatePrimaryDelta,
  onBatchUpdatePrimaryDeltas,
  onUpdateTransferFlow,
  onUpdateTransferRow,
  onResetTransferRow,
  onResetPreferenceFlows,
  liveVecSnapshot,
  liveVecFetching,
  liveVecProgress,
  liveVecError,
  onLoadLiveVecPrimaries,
  onLoadLiveVec2cp,
}) => {
  const scopeTitle = useMemo(() => {
    if (selectedSeatId) {
      const seat = electorates.find((e) => e.id === selectedSeatId);
      if (seat) return `${seat.name} District`;
    }
    if (selectedRegionId) {
      return `${REGIONS[selectedRegionId]?.name || selectedRegionId} Region`;
    }
    return 'Victoria (Statewide · 88 Districts)';
  }, [selectedSeatId, selectedRegionId, electorates]);

  const activeScopeId = selectedSeatId || selectedRegionId || null;

  const handleClearScope = () => {
    if (selectedSeatId && onClearSeatSelection) {
      onClearSeatSelection();
    } else if (selectedRegionId) {
      onSelectRegion(null);
    }
  };

  // Compute aggregate transfer flows & active flows for multi-seat matrix (when Sankey is hidden and not in direct 2CP mode)
  const isDirectLive2cpMode = activePresetId === 'live_vec_2cp';

  const multiSeatMatrixData = useMemo(() => {
    if (selectedSeatId || isDirectLive2cpMode) return null;

    const baseline = getScopeBaselineData(activeScopeId);
    const parties: PartyGroup[] = ['ALP', 'COALITION', 'GRN', 'ON', 'OTH'];
    const total = baseline.totalFormalVotes || 1;
    const currentPrimaries: Record<PartyGroup, number> = { ...baseline.primaryVotes };

    parties.forEach((p) => {
      const deltaPct = preferenceDeltas.primaryDeltas[p] || 0;
      if (deltaPct !== 0) {
        currentPrimaries[p] = Math.max(0, currentPrimaries[p] + Math.round((deltaPct / 100) * total));
      }
    });

    const isOnActive = (currentPrimaries.ON || 0) > 0;
    const baselineTransferFlows = computeAdjustedTransferFlows(
      baseline.transferFlows,
      isOnActive,
      {},
      true
    );
    const currentTransferFlows = computeAdjustedTransferFlows(
      baseline.transferFlows,
      isOnActive,
      preferenceDeltas.transferOverrides,
      true
    );

    const simulation = runInstantRunoff(currentPrimaries, currentTransferFlows);
    const activeFlows = new Set<string>();
    simulation.stages.forEach((stage, idx) => {
      if (idx === 0) return;
      stage.transfers.forEach((t) => {
        if (!t.isRetained && t.votes > 0) {
          activeFlows.add(`${t.fromParty}->${t.toParty}`);
        }
      });
    });

    return {
      baselineTransferFlows,
      currentTransferFlows,
      activeFlows,
    };
  }, [selectedSeatId, isDirectLive2cpMode, activeScopeId, preferenceDeltas]);

  return (
    <div
      id="section-scenario-controls"
      className="flex flex-col gap-4 bg-card rounded-lg border-subtle p-5 shadow-sm"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="serif text-white italic text-xl">
            Swing &amp; Preference Simulator
          </h3>
        </div>
        {onOpenGuide && (
          <SectionHeaderActions
            elementId="section-scenario-controls"
            sectionTitle="Swing & Preference Simulator"
            guideTab="party_swing"
            onOpenGuide={onOpenGuide}
          />
        )}
      </div>

      {/* 1. Global Scenarios, Scope & Seat Overrides Bar */}
      <GlobalScenariosBar
        currentSwings={partySwings}
        selectedSeatId={selectedSeatId}
        selectedRegionId={selectedRegionId}
        electorates={electorates}
        activePresetId={activePresetId}
        customOverridesCount={customOverridesCount}
        hasAnyModifications={hasAnyModifications}
        onApplyPresetState={onApplyPresetState}
        onClearScope={handleClearScope}
        onClearOverrides={onClearOverrides}
        onResetAll={onResetAll}
        liveVecSnapshot={liveVecSnapshot}
        liveVecFetching={liveVecFetching}
        liveVecProgress={liveVecProgress}
        liveVecError={liveVecError}
        onLoadLiveVecPrimaries={onLoadLiveVecPrimaries}
        onLoadLiveVec2cp={onLoadLiveVec2cp}
      />

      {/* 2. Unified 6-Party Primary Swing Bar & Preference Flows (disabled in direct Live VEC 2CP mode) */}
      {isDirectLive2cpMode ? (
        <div className="flex flex-col gap-2.5 p-3.5 rounded-xl bg-teal-500/10 border border-teal-500/30 text-xs">
          <div className="flex items-center gap-2 text-teal-200 font-semibold">
            <Radio size={14} className="text-teal-400 shrink-0" />
            <span>Direct VEC 2CP Active (Preference Model Bypassed)</span>
          </div>
          <p className="text-[11px] text-slate-300 leading-relaxed">
            Showing official two-candidate-preferred (2CP) leaders and margins directly from the VEC district pages
            {liveVecSnapshot
              ? ` (${liveVecSnapshot.reportingTwoCandidateCount} of 88 districts reporting 2CP; remaining seats stay at 2022 baseline)`
              : ''}. Preference flows and primary swing sliders are not applied in this mode.
          </p>
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={onLoadLiveVecPrimaries}
              className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-300 hover:text-white bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 px-2.5 py-1 rounded transition-colors cursor-pointer"
            >
              Switch to Live VEC · Primaries (Preference Model)
            </button>
          </div>
        </div>
      ) : (
        <>
          {!selectedSeatId && (
            <PartySwingBar
              currentSwings={partySwings}
              onUpdateSwings={onUpdatePartySwings}
              onResetSwings={onResetPartySwings}
              selectedSeatId={selectedSeatId}
              selectedRegionId={selectedRegionId}
              electorates={electorates}
            />
          )}

          {/* 3. Scope-Exclusive Preference Flows:
              - Single District -> Sankey Diagram (Matrix hidden)
              - Statewide / Region -> Editable Preference Distribution Matrix (Sankey hidden) */}
          {selectedSeatId ? (
            <div className="flex flex-col gap-3 pt-4 border-t border-white/10">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-xs font-semibold text-white tracking-wide">
                  District Preference Elimination Flow
                </h4>
                <span className="text-[11px] font-mono text-slate-400">
                  {scopeTitle}
                </span>
              </div>
              <PreferenceSankey
                scopeId={activeScopeId}
                scopeTitle={scopeTitle}
                preferenceDeltas={preferenceDeltas}
                onUpdatePrimaryDelta={onUpdatePrimaryDelta}
                onBatchUpdatePrimaryDeltas={onBatchUpdatePrimaryDeltas}
                onUpdateTransferFlow={onUpdateTransferFlow}
                onResetDeltas={onResetPreferenceFlows}
                onClearScope={handleClearScope}
              />
            </div>
          ) : (
            multiSeatMatrixData && (
              <PreferenceDistributionMatrix
                scopeId={activeScopeId}
                scopeTitle={scopeTitle}
                currentTransferFlows={multiSeatMatrixData.currentTransferFlows}
                baselineTransferFlows={multiSeatMatrixData.baselineTransferFlows}
                transferOverrides={preferenceDeltas.transferOverrides}
                activeFlows={multiSeatMatrixData.activeFlows}
                onUpdateTransferRow={onUpdateTransferRow}
                onResetTransferRow={onResetTransferRow}
                onResetAllTransfers={onResetPreferenceFlows}
              />
            )
          )}
        </>
      )}
    </div>
  );
};
