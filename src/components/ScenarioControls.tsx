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

  // Compute aggregate transfer flows & active flows for multi-seat matrix (when Sankey is hidden)
  const multiSeatMatrixData = useMemo(() => {
    if (selectedSeatId) return null;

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
  }, [selectedSeatId, activeScopeId, preferenceDeltas]);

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
      />

      {/* 2. Unified 6-Party Primary Swing Bar (hidden when District Sankey is showing) */}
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
    </div>
  );
};
