import React, { useMemo, useRef, useState, useEffect } from 'react';
import {
  PartyGroup,
  PartyTransferFlow,
  TransferRibbon,
  runInstantRunoff,
  getPartyColor,
  getPartyLabel,
  getPartyCode,
  getScopeBaselineData,
  getBaselinePreferenceMap,
  getBaselineDefaultTransfers,
  PreferenceModelDeltas,
  computeAdjustedTransferFlows,
  deriveLiveCandidateMinorOtherVotes,
  ALL_PARTY_GROUPS,
} from '../utils/preferenceEngine';
import { BaselineYear } from '../types/simulator';
import type { LiveVecCandidateRow } from '../services/vecLiveScraper';
import { RotateCcw, Info, ArrowRight } from 'lucide-react';

function formatCandidateShortName(raw?: string | null): string | null {
  if (!raw) return null;
  const cleaned = raw.trim();
  if (!cleaned) return null;
  if (cleaned.includes(',')) {
    const [surnameRaw, givenRaw] = cleaned.split(',', 2);
    const surname = surnameRaw.trim();
    const first = givenRaw.trim().split(/\s+/)[0] || '';
    const titleCase = (s: string) =>
      s
        .toLowerCase()
        .replace(/(^|[-\s'])([a-z])/g, (_, sep, ch) => `${sep}${ch.toUpperCase()}`);
    return first ? `${titleCase(first)} ${titleCase(surname)}` : titleCase(surname);
  }
  return cleaned;
}

interface SankeyNode {
  x: number;
  y: number;
  h: number;
  votes: number;
  pct: number;
  candidateName?: string;
}

interface PreferenceSankeyProps {
  scopeId: string | null;
  scopeTitle: string;
  baselineYear?: BaselineYear;
  preferenceDeltas: PreferenceModelDeltas;
  onUpdatePrimaryDelta: (party: PartyGroup, deltaPct: number) => void;
  onBatchUpdatePrimaryDeltas?: (deltas: Partial<Record<PartyGroup, number>>) => void;
  onUpdateTransferFlow: (fromParty: PartyGroup, toParty: PartyGroup, newPct: number) => void;
  onUpdateTransferRow?: (fromParty: PartyGroup, nextFlow: PartyTransferFlow) => void;
  onResetDeltas: () => void;
  onClearScope?: () => void;
  excludeOtherFirst?: boolean;
  onToggleExcludeOtherFirst?: (next: boolean) => void;
  autoRebalance?: boolean;
  onToggleAutoRebalance?: (next: boolean) => void;
  liveCandidates?: LiveVecCandidateRow[];
}

export const PreferenceSankey: React.FC<PreferenceSankeyProps> = ({
  scopeId,
  scopeTitle,
  baselineYear = '2022' as BaselineYear,
  preferenceDeltas,
  onUpdatePrimaryDelta,
  onBatchUpdatePrimaryDeltas,
  onUpdateTransferFlow,
  onUpdateTransferRow,
  onResetDeltas,
  excludeOtherFirst: controlledExcludeOtherFirst,
  onToggleExcludeOtherFirst,
  autoRebalance: controlledAutoRebalance,
  onToggleAutoRebalance,
  liveCandidates,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);

  const [localExcludeOtherFirst, setLocalExcludeOtherFirst] = useState<boolean>(false);
  const [localAutoRebalance, setLocalAutoRebalance] = useState<boolean>(true);

  const excludeOtherFirst =
    controlledExcludeOtherFirst !== undefined
      ? controlledExcludeOtherFirst
      : localExcludeOtherFirst;
  const autoRebalance =
    controlledAutoRebalance !== undefined
      ? controlledAutoRebalance
      : localAutoRebalance;

  const handleToggleExcludeOtherFirst = (next: boolean) => {
    if (onToggleExcludeOtherFirst) onToggleExcludeOtherFirst(next);
    else setLocalExcludeOtherFirst(next);
  };

  const handleToggleAutoRebalance = (next: boolean) => {
    if (onToggleAutoRebalance) onToggleAutoRebalance(next);
    else setLocalAutoRebalance(next);
  };

  // Active dragging state
  const [activeDrag, setActiveDrag] = useState<{
    type: 'primary' | 'transfer';
    party?: PartyGroup;
    fromParty?: PartyGroup;
    toParty?: PartyGroup;
    startY: number;
    initialVal: number;
    startDeltas?: Record<PartyGroup, number>;
    startEffectiveShares?: Record<PartyGroup, number>;
    baseSharePcts?: Record<PartyGroup, number>;
    startTransferTargets?: Partial<Record<PartyGroup, number>>;
    transferTargetsList?: PartyGroup[];
  } | null>(null);

  const [hoveredRibbon, setHoveredRibbon] = useState<{
    fromParty: PartyGroup;
    toParty: PartyGroup;
    votes: number;
    pct: number;
    isRetained: boolean;
  } | null>(null);

  const [hoveredNode, setHoveredNode] = useState<{
    sIdx: number;
    stageLabel: string;
    party: PartyGroup;
  } | null>(null);

  // 1. Compute baseline and adjusted data
  const baseline = useMemo(
    () => getScopeBaselineData(scopeId, baselineYear),
    [scopeId, baselineYear]
  );

  const parties: PartyGroup[] = ALL_PARTY_GROUPS;

  // Calculate current adjusted primaries
  const currentPrimaries = useMemo(() => {
    const res: Record<PartyGroup, number> = { ...baseline.primaryVotes };
    const total = baseline.totalFormalVotes || 1;

    parties.forEach((p) => {
      const deltaPct = preferenceDeltas.primaryDeltas[p] || 0;
      if (deltaPct !== 0) {
        res[p] = Math.max(0, res[p] + Math.round((deltaPct / 100) * total));
      }
    });
    return res;
  }, [baseline, preferenceDeltas]);

  // Parties that currently have 0% or dropped off the primary count
  const zeroParties = useMemo(() => {
    return parties.filter((p) => (currentPrimaries[p] || 0) <= 0);
  }, [currentPrimaries]);

  // Put a 0% / dropped off party back in with 1% primary
  const handlePutPartyBack = (targetParty: PartyGroup) => {
    const totalFormal = baseline.totalFormalVotes || 1;
    const targetVotes = Math.max(1, Math.round(0.01 * totalFormal));
    const baselineVotes = baseline.primaryVotes[targetParty] || 0;
    const targetDelta = Number((((targetVotes - baselineVotes) / totalFormal) * 100).toFixed(1));

    if (!autoRebalance) {
      onUpdatePrimaryDelta(targetParty, targetDelta);
      return;
    }

    const activeOtherParties = parties.filter(
      (p) => p !== targetParty && (currentPrimaries[p] || 0) > 0
    );

    const deltasToApply: Partial<Record<PartyGroup, number>> = {
      [targetParty]: targetDelta,
    };

    if (activeOtherParties.length > 0) {
      const deductionPerParty = Number((1.0 / activeOtherParties.length).toFixed(2));
      activeOtherParties.forEach((p) => {
        const currentDelta = preferenceDeltas.primaryDeltas[p] || 0;
        deltasToApply[p] = Number((currentDelta - deductionPerParty).toFixed(2));
      });
    }

    if (onBatchUpdatePrimaryDeltas) {
      onBatchUpdatePrimaryDeltas(deltasToApply);
    } else {
      Object.entries(deltasToApply).forEach(([p, delta]) => {
        onUpdatePrimaryDelta(p as PartyGroup, delta);
      });
    }
  };

  const hasHistoricalOn = useMemo(() => {
    const prefMap = getBaselinePreferenceMap(baselineYear);
    return Boolean(scopeId && prefMap[scopeId] && (baseline.primaryVotes.ON || 0) > 0);
  }, [scopeId, baselineYear, baseline.primaryVotes.ON]);

  // Calculate current adjusted transfer flows
  const currentTransferFlows = useMemo(() => {
    const isOnActive = (currentPrimaries.ON || 0) > 0;
    return computeAdjustedTransferFlows(
      baseline.transferFlows,
      isOnActive,
      preferenceDeltas.transferOverrides,
      hasHistoricalOn,
      baselineYear
    );
  }, [baseline, currentPrimaries, preferenceDeltas, hasHistoricalOn, baselineYear]);

  // Derive live candidate Top-5 split for Other if live candidates are active
  const liveOtherSplit = useMemo(() => {
    if (!liveCandidates || liveCandidates.length === 0) return undefined;
    return deriveLiveCandidateMinorOtherVotes(liveCandidates, currentPrimaries.OTH || 0);
  }, [liveCandidates, currentPrimaries.OTH]);

  const defaultTransfers = useMemo(
    () => getBaselineDefaultTransfers(baselineYear),
    [baselineYear]
  );

  const hasOthTransferOverride = Boolean(
    preferenceDeltas.transferOverrides?.OTH &&
      Object.keys(preferenceDeltas.transferOverrides.OTH).length > 0
  );

  // Run full instant-runoff simulation
  const simulation = useMemo(() => {
    const useBundledCandidates = !liveOtherSplit;
    return runInstantRunoff(currentPrimaries, currentTransferFlows, {
      excludeOtherFirst,
      splitMinorOther: true,
      minorOtherVotes: liveOtherSplit?.minorVotes,
      strongOtherCandidateName: liveOtherSplit?.strongCandidateName,
      candidates: useBundledCandidates ? baseline.seatData?.candidates : undefined,
      minorOtherFlow: hasOthTransferOverride ? undefined : baseline.seatData?.minorOtherFlow,
      topOtherFlow: hasOthTransferOverride ? undefined : baseline.seatData?.topOtherFlow,
      defaultTransfers,
    });
  }, [
    currentPrimaries,
    currentTransferFlows,
    excludeOtherFirst,
    liveOtherSplit,
    hasOthTransferOverride,
    baseline.seatData,
    defaultTransfers,
  ]);

  // Sankey Layout Geometry
  const width = 740;
  const height = 412;
  const leftMargin = 42;
  const rightMargin = 20;
  const paddingTop = 26;
  const paddingBottom = 94;
  const nodeWidth = 26;
  const usableHeight = height - paddingTop - paddingBottom;
  const gapBetweenNodes = 9;
  const exclBadgeY = paddingTop + usableHeight + 8;
  const miniBarTopY = exclBadgeY + 22;
  const miniBarMaxW = 42;
  const miniBarH = 6.5;
  const miniBarGap = 2;

  const primaryTotalVotes = useMemo(
    () => parties.reduce((sum, p) => sum + Math.max(0, currentPrimaries[p] || 0), 0),
    [currentPrimaries, parties]
  );

  const primarySumPct = useMemo(
    () => Number(((primaryTotalVotes / (baseline.totalFormalVotes || 1)) * 100).toFixed(1)),
    [primaryTotalVotes, baseline.totalFormalVotes]
  );

  // Stages calculation for Sankey nodes & links
  const stageCount = simulation.stages.length;
  const colSpacing =
    stageCount > 1 ? (width - leftMargin - rightMargin - nodeWidth) / (stageCount - 1) : 100;

  // Calculate (x, y, height) for every candidate in every stage
  const nodePositions = useMemo(() => {
    const positions: Array<Record<PartyGroup, SankeyNode>> = [];
    const baseFormal = baseline.totalFormalVotes || 1;

    simulation.stages.forEach((stage, sIdx) => {
      const stageRecord: Record<PartyGroup, SankeyNode> = {} as Record<PartyGroup, SankeyNode>;

      const totalStageVotes = stage.candidates.reduce((sum, c) => sum + c.votes, 0) || 1;
      const scaleDenom =
        !autoRebalance && sIdx === 0
          ? Math.max(totalStageVotes, baseFormal)
          : totalStageVotes;
      const totalGaps = (stage.candidates.length - 1) * gapBetweenNodes;
      const availableNodeHeight = usableHeight - totalGaps;

      const sortedCandidates = [...stage.candidates].sort((a, b) => {
        const order: Record<PartyGroup, number> = {
          VS: 1,
          GRN: 2,
          ALP: 3,
          OTH: 4,
          COALITION: 5,
          ON: 6,
        };
        return order[a.party] - order[b.party];
      });

      let currentY = paddingTop;
      const x = leftMargin + sIdx * colSpacing;

      sortedCandidates.forEach((cand) => {
        const h = Math.max(8, (cand.votes / scaleDenom) * availableNodeHeight);
        const pct =
          !autoRebalance && sIdx === 0
            ? Number(((cand.votes / baseFormal) * 100).toFixed(1))
            : cand.percentage;
        stageRecord[cand.party] = {
          x,
          y: currentY,
          h,
          votes: cand.votes,
          pct,
          candidateName: cand.candidateName,
        };
        currentY += h + gapBetweenNodes;
      });

      positions.push(stageRecord);
    });

    return positions;
  }, [
    simulation,
    usableHeight,
    colSpacing,
    gapBetweenNodes,
    leftMargin,
    paddingTop,
    autoRebalance,
    baseline.totalFormalVotes,
  ]);

  const hoveredNodeInfo = useMemo(() => {
    if (!hoveredNode) return null;
    const node = nodePositions[hoveredNode.sIdx]?.[hoveredNode.party];
    if (!node) return null;
    return {
      ...hoveredNode,
      votes: node.votes,
      pct: node.pct,
      candidateName: node.candidateName,
    };
  }, [hoveredNode, nodePositions]);

  const startPrimaryDrag = (party: PartyGroup, clientY: number) => {
    const totalFormal = baseline.totalFormalVotes || 1;
    const baseSharePcts: Record<PartyGroup, number> = {
      ALP: (baseline.primaryVotes.ALP / totalFormal) * 100,
      COALITION: (baseline.primaryVotes.COALITION / totalFormal) * 100,
      GRN: (baseline.primaryVotes.GRN / totalFormal) * 100,
      VS: (baseline.primaryVotes.VS / totalFormal) * 100,
      ON: (baseline.primaryVotes.ON / totalFormal) * 100,
      OTH: (baseline.primaryVotes.OTH / totalFormal) * 100,
    };
    const startDeltas: Record<PartyGroup, number> = {
      ALP: preferenceDeltas.primaryDeltas.ALP || 0,
      COALITION: preferenceDeltas.primaryDeltas.COALITION || 0,
      GRN: preferenceDeltas.primaryDeltas.GRN || 0,
      VS: preferenceDeltas.primaryDeltas.VS || 0,
      ON: preferenceDeltas.primaryDeltas.ON || 0,
      OTH: preferenceDeltas.primaryDeltas.OTH || 0,
    };
    const startEffectiveShares: Record<PartyGroup, number> = {
      ALP: Math.max(0, baseSharePcts.ALP + startDeltas.ALP),
      COALITION: Math.max(0, baseSharePcts.COALITION + startDeltas.COALITION),
      GRN: Math.max(0, baseSharePcts.GRN + startDeltas.GRN),
      VS: Math.max(0, baseSharePcts.VS + startDeltas.VS),
      ON: Math.max(0, baseSharePcts.ON + startDeltas.ON),
      OTH: Math.max(0, baseSharePcts.OTH + startDeltas.OTH),
    };

    setActiveDrag({
      type: 'primary',
      party,
      startY: clientY,
      initialVal: startDeltas[party],
      startDeltas,
      startEffectiveShares,
      baseSharePcts,
    });
  };

  const startTransferDrag = (
    fromParty: PartyGroup,
    toParty: PartyGroup,
    clientY: number,
    currentPct: number,
    stageTransfers: TransferRibbon[]
  ) => {
    const editable = stageTransfers.filter((t) => !t.isRetained && t.toParty !== fromParty);
    const rawSum = editable.reduce((sum, t) => sum + Math.max(0, t.percentageOfTransfer), 0);
    const startTransferTargets: Partial<Record<PartyGroup, number>> = {};
    const transferTargetsList: PartyGroup[] = [];

    editable.forEach((t) => {
      transferTargetsList.push(t.toParty);
      startTransferTargets[t.toParty] =
        rawSum > 0
          ? Number(((Math.max(0, t.percentageOfTransfer) / rawSum) * 100).toFixed(1))
          : Number((100 / Math.max(1, editable.length)).toFixed(1));
    });

    const normalizedInitial = startTransferTargets[toParty] ?? currentPct;

    setActiveDrag({
      type: 'transfer',
      fromParty,
      toParty,
      startY: clientY,
      initialVal: normalizedInitial,
      startTransferTargets,
      transferTargetsList,
    });
  };

  // Handle Drag Events for mouse and touch
  useEffect(() => {
    if (!activeDrag) return;

    const handleMove = (clientY: number) => {
      const deltaY = clientY - activeDrag.startY;

      if (activeDrag.type === 'primary' && activeDrag.party) {
        const targetParty = activeDrag.party;
        const desiredChange = -deltaY * 0.1;
        const startEff = activeDrag.startEffectiveShares;
        const basePcts = activeDrag.baseSharePcts;
        const startDeltas = activeDrag.startDeltas;

        if (autoRebalance && startEff && basePcts && startDeltas && onBatchUpdatePrimaryDeltas) {
          const startTargetEff = startEff[targetParty];
          const clampedTargetEff = Number(
            Math.max(0, Math.min(100, startTargetEff + desiredChange)).toFixed(1)
          );
          const actualChange = clampedTargetEff - startTargetEff;

          const workingEff: Record<PartyGroup, number> = {
            ...startEff,
            [targetParty]: clampedTargetEff,
          };
          const updatedDeltas: Record<PartyGroup, number> = {
            ...startDeltas,
            [targetParty]: Number((clampedTargetEff - basePcts[targetParty]).toFixed(1)),
          };

          let remainingToAbsorb = -actualChange;
          const otherParties = parties.filter((p) => p !== targetParty);

          for (let pass = 0; pass < 3 && Math.abs(remainingToAbsorb) > 0.05; pass++) {
            const eligible = otherParties.filter((p) =>
              remainingToAbsorb < 0 ? workingEff[p] > 0.05 : workingEff[p] < 99.95
            );
            if (eligible.length === 0) break;

            const eligibleSum = eligible.reduce((sum, p) => sum + Math.max(0.1, workingEff[p]), 0);
            let absorbed = 0;

            eligible.forEach((p) => {
              const proportion = Math.max(0.1, workingEff[p]) / eligibleSum;
              const nextEff = Math.max(
                0,
                Math.min(100, workingEff[p] + remainingToAbsorb * proportion)
              );
              const diff = nextEff - workingEff[p];
              workingEff[p] = nextEff;
              updatedDeltas[p] = Number((nextEff - basePcts[p]).toFixed(1));
              absorbed += diff;
            });

            remainingToAbsorb -= absorbed;
          }

          onBatchUpdatePrimaryDeltas(updatedDeltas);
        } else if (startEff && basePcts) {
          const startTargetEff = startEff[targetParty];
          const clampedTargetEff = Math.max(0, Math.min(100, startTargetEff + desiredChange));
          const nextDelta = Number((clampedTargetEff - basePcts[targetParty]).toFixed(1));
          onUpdatePrimaryDelta(targetParty, nextDelta);
        } else {
          const deltaPct = Number((activeDrag.initialVal + desiredChange).toFixed(1));
          onUpdatePrimaryDelta(targetParty, deltaPct);
        }
      } else if (
        activeDrag.type === 'transfer' &&
        activeDrag.fromParty &&
        activeDrag.toParty
      ) {
        const clamped = Math.max(
          0,
          Math.min(100, Number((activeDrag.initialVal - deltaY * 0.25).toFixed(1)))
        );

        if (
          onUpdateTransferRow &&
          activeDrag.startTransferTargets &&
          activeDrag.transferTargetsList &&
          activeDrag.transferTargetsList.length > 1
        ) {
          const fromP = activeDrag.fromParty;
          const targetP = activeDrag.toParty;
          const others = activeDrag.transferTargetsList.filter((p) => p !== targetP);
          const remaining = Math.max(0, Number((100 - clamped).toFixed(1)));
          const othersSum = others.reduce(
            (sum, p) => sum + Math.max(0, activeDrag.startTransferTargets![p] || 0),
            0
          );

          const nextValues: Record<PartyGroup, number> = {
            ALP: 0,
            COALITION: 0,
            GRN: 0,
            VS: 0,
            ON: 0,
            OTH: 0,
          };
          nextValues[targetP] = clamped;

          if (othersSum > 0.05) {
            let allocated = 0;
            others.forEach((p, idx) => {
              if (idx === others.length - 1) {
                nextValues[p] = Math.max(0, Number((remaining - allocated).toFixed(1)));
              } else {
                const share = Number(
                  (
                    (Math.max(0, activeDrag.startTransferTargets![p] || 0) / othersSum) *
                    remaining
                  ).toFixed(1)
                );
                nextValues[p] = Math.max(0, share);
                allocated = Number((allocated + nextValues[p]).toFixed(1));
              }
            });
          } else {
            let allocated = 0;
            others.forEach((p, idx) => {
              if (idx === others.length - 1) {
                nextValues[p] = Math.max(0, Number((remaining - allocated).toFixed(1)));
              } else {
                const equalShare = Number((remaining / others.length).toFixed(1));
                nextValues[p] = equalShare;
                allocated = Number((allocated + equalShare).toFixed(1));
              }
            });
          }

          onUpdateTransferRow(fromP, {
            toALP: nextValues.ALP,
            toCoalition: nextValues.COALITION,
            toGreens: nextValues.GRN,
            toVicSocialists: nextValues.VS,
            toOneNation: nextValues.ON,
            toOther: nextValues.OTH,
          });
        } else {
          onUpdateTransferFlow(activeDrag.fromParty, activeDrag.toParty, clamped);
        }
      }
    };

    const onMouseMove = (e: MouseEvent) => handleMove(e.clientY);
    const onTouchMove = (e: TouchEvent) => {
      if (e.cancelable) {
        e.preventDefault();
      }
      if (e.touches[0]) handleMove(e.touches[0].clientY);
    };

    const handleEnd = () => setActiveDrag(null);

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', handleEnd);
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    window.addEventListener('touchend', handleEnd);
    window.addEventListener('touchcancel', handleEnd);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', handleEnd);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', handleEnd);
      window.removeEventListener('touchcancel', handleEnd);
    };
  }, [
    activeDrag,
    autoRebalance,
    onBatchUpdatePrimaryDeltas,
    onUpdatePrimaryDelta,
    onUpdateTransferFlow,
    onUpdateTransferRow,
  ]);

  const topOtherShortName = useMemo(
    () => formatCandidateShortName(simulation.topOtherCandidateName),
    [simulation.topOtherCandidateName]
  );

  const firstStageStatusNote = useMemo(() => {
    const stage1 = simulation.stages[1];
    if (!stage1) return null;
    if (excludeOtherFirst && stage1.eliminatedParty === 'OTH') {
      return 'All OTH excluded first (Round 1)';
    }
    if (liveOtherSplit) {
      const liveShort = formatCandidateShortName(liveOtherSplit.strongCandidateName);
      if (liveOtherSplit.minorVotes > 0 && liveShort) {
        return `Minor OTH (< Top 5) excluded Round 1 · ${liveShort} continues`;
      }
      if (liveOtherSplit.minorVotes > 0 && !liveOtherSplit.strongCandidateName) {
        return 'No OTH candidate in Top 5 · all OTH distributed Round 1';
      }
    }
    if (stage1.isPartialExclusion) {
      return topOtherShortName
        ? `Minor OTH (< Top 5) distributed Round 1 · ${topOtherShortName} continues`
        : 'Minor OTH (< Top 5) distributed Round 1 · top OTH continues';
    }
    if (stage1.exclusionLabel === 'Excl: Minor OTH') {
      return 'No OTH candidate in Top 5 · minor OTH distributed Round 1';
    }
    return null;
  }, [simulation.stages, excludeOtherFirst, liveOtherSplit, topOtherShortName]);

  return (
    <div className="flex flex-col gap-4 text-xs font-sans select-none">
      {/* Interactive Sankey Canvas */}
      <div className="relative rounded-lg bg-black/40 border border-white/10 p-2 overflow-x-auto">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto min-w-[540px] block"
        >
          <defs>
            {/* Gradients for transfers from eliminated parties */}
            {parties.map((from) =>
              parties.map((to) => (
                <linearGradient
                  key={`grad-${from}-${to}`}
                  id={`grad-${from}-${to}`}
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="0%"
                >
                  <stop
                    offset="0%"
                    stopColor={from === 'VS' ? '#52525B' : getPartyColor(from)}
                    stopOpacity="0.82"
                  />
                  <stop
                    offset="100%"
                    stopColor={to === 'VS' ? '#52525B' : getPartyColor(to)}
                    stopOpacity="0.9"
                  />
                </linearGradient>
              ))
            )}
          </defs>

          {/* Stage Headers */}
          {simulation.stages.map((stage, idx) => {
            const x = leftMargin + idx * colSpacing + nodeWidth / 2;
            return (
              <g key={`header-${idx}`}>
                <text
                  x={x}
                  y={14}
                  textAnchor="middle"
                  fill="#94A3B8"
                  fontSize="10"
                  fontWeight="bold"
                  className="font-sans tracking-wider uppercase"
                >
                  {stage.stageIndex === 0
                    ? '1. Primary'
                    : idx === simulation.stages.length - 1
                    ? 'Final (2CP)'
                    : `Round ${stage.stageIndex}`}
                </text>
              </g>
            );
          })}

          {/* Excluded party badges moved to bottom of Sankey (see below ribbons/nodes) */}

          {/* Ribbon Flows between consecutive stages */}
          {simulation.stages.slice(1).map((stage, sIdx) => {
            const prevStageIdx = sIdx;
            const nextStageIdx = sIdx + 1;
            const prevPositions = nodePositions[prevStageIdx];
            const nextPositions = nodePositions[nextStageIdx];

            if (!prevPositions || !nextPositions) return null;

            type IndexedRibbon = {
              t: (typeof stage.transfers)[number];
              tIdx: number;
              fromNode: SankeyNode;
              toNode: SankeyNode;
              ribbonSourceHeight: number;
              ribbonTargetHeight: number;
              y0: number;
              y1: number;
            };

            const validTransfers = stage.transfers
              .map((t, tIdx) => {
                const fromNode = prevPositions[t.fromParty];
                const toNode = nextPositions[t.toParty];
                if (!fromNode || !toNode) return null;
                if (!t.isRetained && t.fromParty === t.toParty && t.votes <= 0) return null;
                return { t, tIdx, fromNode, toNode };
              })
              .filter(
                (
                  item
                ): item is {
                  t: (typeof stage.transfers)[number];
                  tIdx: number;
                  fromNode: SankeyNode;
                  toNode: SankeyNode;
                } => item !== null
              );

            const outgoingVoteTotals: Partial<Record<PartyGroup, number>> = {};
            const outgoingCounts: Partial<Record<PartyGroup, number>> = {};
            const incomingVoteTotals: Partial<Record<PartyGroup, number>> = {};
            const incomingCounts: Partial<Record<PartyGroup, number>> = {};

            validTransfers.forEach(({ t }) => {
              outgoingVoteTotals[t.fromParty] =
                (outgoingVoteTotals[t.fromParty] || 0) + t.votes;
              outgoingCounts[t.fromParty] = (outgoingCounts[t.fromParty] || 0) + 1;
              incomingVoteTotals[t.toParty] =
                (incomingVoteTotals[t.toParty] || 0) + t.votes;
              incomingCounts[t.toParty] = (incomingCounts[t.toParty] || 0) + 1;
            });

            const items: IndexedRibbon[] = validTransfers.map(
              ({ t, tIdx, fromNode, toNode }) => {
                const outCount = outgoingCounts[t.fromParty] || 0;
                const inCount = incomingCounts[t.toParty] || 0;
                const fromTotal = outgoingVoteTotals[t.fromParty] || fromNode.votes || 1;
                const toTotal = incomingVoteTotals[t.toParty] || toNode.votes || 1;

                const ribbonSourceHeight =
                  t.isRetained && outCount === 1
                    ? fromNode.h
                    : (t.votes / fromTotal) * fromNode.h;

                const ribbonTargetHeight =
                  t.isRetained && inCount === 1
                    ? toNode.h
                    : (t.votes / toTotal) * toNode.h;

                return {
                  t,
                  tIdx,
                  fromNode,
                  toNode,
                  ribbonSourceHeight,
                  ribbonTargetHeight,
                  y0: fromNode.y,
                  y1: toNode.y,
                };
              }
            );

            // Order outgoing ribbons by the next round's remaining parties (top -> bottom)
            const fromOffsets: Partial<Record<PartyGroup, number>> = {};
            [...items]
              .sort((a, b) => {
                if (a.t.fromParty !== b.t.fromParty) {
                  return a.fromNode.y - b.fromNode.y;
                }
                const targetDiff = a.toNode.y - b.toNode.y;
                if (targetDiff !== 0) return targetDiff;
                return (a.t.isRetained ? 0 : 1) - (b.t.isRetained ? 0 : 1);
              })
              .forEach((item) => {
                const offset = fromOffsets[item.t.fromParty] || 0;
                item.y0 = item.fromNode.y + offset;
                fromOffsets[item.t.fromParty] = offset + item.ribbonSourceHeight;
              });

            // Order incoming ribbons by the previous round's parties (top -> bottom)
            const toOffsets: Partial<Record<PartyGroup, number>> = {};
            [...items]
              .sort((a, b) => {
                if (a.t.toParty !== b.t.toParty) {
                  return a.toNode.y - b.toNode.y;
                }
                const sourceDiff = a.fromNode.y - b.fromNode.y;
                if (sourceDiff !== 0) return sourceDiff;
                return (a.t.isRetained ? 0 : 1) - (b.t.isRetained ? 0 : 1);
              })
              .forEach((item) => {
                const offset = toOffsets[item.t.toParty] || 0;
                item.y1 = item.toNode.y + offset;
                toOffsets[item.t.toParty] = offset + item.ribbonTargetHeight;
              });

            // Render retained ribbons underneath transfer ribbons so drag handles stay clear
            const renderOrder = [...items].sort(
              (a, b) => (a.t.isRetained ? 0 : 1) - (b.t.isRetained ? 0 : 1)
            );

            return (
              <g key={`flows-stage-${sIdx}`}>
                {renderOrder.map(
                  ({
                    t,
                    tIdx,
                    fromNode,
                    toNode,
                    ribbonSourceHeight,
                    ribbonTargetHeight,
                    y0,
                    y1,
                  }) => {
                    const x0 = fromNode.x + nodeWidth;
                    const x1 = toNode.x;

                    const dx = (x1 - x0) * 0.5;
                    const pathData = `
                    M ${x0} ${y0}
                    C ${x0 + dx} ${y0}, ${x1 - dx} ${y1}, ${x1} ${y1}
                    L ${x1} ${y1 + ribbonTargetHeight}
                    C ${x1 - dx} ${y1 + ribbonTargetHeight}, ${x0 + dx} ${y0 + ribbonSourceHeight}, ${x0} ${y0 + ribbonSourceHeight}
                    Z
                  `;

                    const midX = (x0 + x1) / 2;
                    const midY =
                      (y0 + ribbonSourceHeight / 2 + y1 + ribbonTargetHeight / 2) / 2;
                    const isHovered =
                      hoveredRibbon?.fromParty === t.fromParty &&
                      hoveredRibbon?.toParty === t.toParty &&
                      hoveredRibbon?.isRetained === t.isRetained;

                    return (
                      <g
                        key={`ribbon-${sIdx}-${tIdx}`}
                        onMouseEnter={() => {
                          setHoveredNode(null);
                          setHoveredRibbon({
                            fromParty: t.fromParty,
                            toParty: t.toParty,
                            votes: t.votes,
                            pct: t.percentageOfTransfer,
                            isRetained: t.isRetained,
                          });
                        }}
                        onMouseLeave={() => setHoveredRibbon(null)}
                        className="transition-opacity duration-150"
                      >
                        <path
                          d={pathData}
                          fill={
                            t.isRetained
                              ? t.fromParty === 'VS'
                                ? '#52525B'
                                : getPartyColor(t.fromParty)
                              : `url(#grad-${t.fromParty}-${t.toParty})`
                          }
                          opacity={t.isRetained ? 0.28 : isHovered ? 0.9 : 0.65}
                          stroke={isHovered ? '#FFFFFF' : 'none'}
                          strokeWidth="0.8"
                          className="cursor-pointer"
                        />

                        {/* Interactive Drag Handle for Transfer Flow Ribbons */}
                        {!t.isRetained && t.toParty !== t.fromParty && (
                          <g
                            transform={`translate(${midX}, ${midY})`}
                            className="cursor-ns-resize touch-none select-none"
                            style={{ touchAction: 'none' }}
                            onMouseDown={(e) => {
                              e.stopPropagation();
                              startTransferDrag(
                                t.fromParty,
                                t.toParty,
                                e.clientY,
                                t.percentageOfTransfer,
                                stage.transfers
                              );
                            }}
                            onTouchStart={(e) => {
                              e.stopPropagation();
                              if (e.cancelable) e.preventDefault();
                              if (e.touches[0]) {
                                startTransferDrag(
                                  t.fromParty,
                                  t.toParty,
                                  e.touches[0].clientY,
                                  t.percentageOfTransfer,
                                  stage.transfers
                                );
                              }
                            }}
                          >
                            <rect
                              x="-16"
                              y="-8"
                              width="32"
                              height="16"
                              rx="4"
                              fill="#1E293B"
                              stroke="#64748B"
                              strokeWidth="1"
                              className="hover:stroke-white transition-colors shadow-sm"
                            />
                            <text
                              x="0"
                              y="3.5"
                              textAnchor="middle"
                              fill="#FFFFFF"
                              fontSize="8"
                              fontWeight="bold"
                              className="pointer-events-none font-mono"
                            >
                              {t.percentageOfTransfer}%
                            </text>
                          </g>
                        )}
                      </g>
                    );
                  }
                )}
              </g>
            );
          })}

          {/* Candidate Nodes for each stage */}
          {nodePositions.map((stageRecord, sIdx) => {
            const isPrimaryStage = sIdx === 0;
            const stageLabel =
              sIdx === 0
                ? '1. Primary'
                : sIdx === simulation.stages.length - 1
                ? 'Final (2CP)'
                : `Round ${simulation.stages[sIdx]?.stageIndex ?? sIdx}`;

            return (
              <g key={`stage-nodes-${sIdx}`}>
                {Object.entries(stageRecord).map(([partyKey, rawNode]) => {
                  const node = rawNode as SankeyNode;
                  const p = partyKey as PartyGroup;
                  const delta = preferenceDeltas.primaryDeltas[p] || 0;
                  const shortCandName =
                    p === 'OTH' ? formatCandidateShortName(node.candidateName) : null;
                  const displayLabel = shortCandName ? `${shortCandName} (OTH)` : getPartyLabel(p);
                  const isNodeHovered =
                    hoveredNode?.sIdx === sIdx && hoveredNode?.party === p;

                  return (
                    <g
                      key={`node-${sIdx}-${p}`}
                      onMouseEnter={() => {
                        setHoveredRibbon(null);
                        setHoveredNode({ sIdx, stageLabel, party: p });
                      }}
                      onMouseLeave={() => setHoveredNode(null)}
                    >
                      {/* Node Rectangle */}
                      <rect
                        x={node.x}
                        y={node.y}
                        width={nodeWidth}
                        height={node.h}
                        rx="3"
                        fill={getPartyColor(p)}
                        stroke={isNodeHovered ? '#FFFFFF' : p === 'VS' ? '#71717A' : '#000000'}
                        strokeWidth={isNodeHovered ? '1.6' : p === 'VS' ? '1.1' : '1'}
                        className={
                          isPrimaryStage
                            ? 'cursor-ns-resize hover:brightness-110 touch-none select-none'
                            : 'cursor-pointer hover:brightness-110'
                        }
                        style={isPrimaryStage ? { touchAction: 'none' } : undefined}
                        onMouseDown={(e) => {
                          if (!isPrimaryStage) return;
                          startPrimaryDrag(p, e.clientY);
                        }}
                        onTouchStart={(e) => {
                          if (!isPrimaryStage) return;
                          if (e.cancelable) e.preventDefault();
                          if (e.touches[0]) {
                            startPrimaryDrag(p, e.touches[0].clientY);
                          }
                        }}
                      />

                      {/* Node Label to the Left of primary stage (Party short name) */}
                      {isPrimaryStage && (
                        <text
                          x={node.x - 6}
                          y={node.y + node.h / 2 + 3}
                          textAnchor="end"
                          fill="#FFFFFF"
                          fontSize="9"
                          fontWeight="bold"
                          className="font-mono"
                        >
                          <title>{displayLabel}</title>
                          {getPartyCode(p)}
                        </text>
                      )}

                      {/* Small percent share value embedded cleanly inside each bar for every round */}
                      {node.h >= 11 && !isPrimaryStage && (
                        <text
                          x={node.x + nodeWidth / 2}
                          y={node.y + node.h / 2 + (node.h >= 16 ? 3 : 2.5)}
                          textAnchor="middle"
                          fill="#FFFFFF"
                          fillOpacity={0.92}
                          fontSize={node.h >= 18 ? '7.5' : '6.5'}
                          fontWeight="600"
                          className="pointer-events-none font-mono tracking-tight select-none"
                        >
                          {node.pct}%
                        </text>
                      )}

                      {/* Draggable interactive percent badge on the 1st (Primary) round */}
                      {isPrimaryStage && (
                        <g
                          transform={`translate(${node.x + nodeWidth / 2}, ${node.y + node.h / 2})`}
                          className="cursor-ns-resize touch-none select-none"
                          style={{ touchAction: 'none' }}
                          onMouseDown={(e) => {
                            e.stopPropagation();
                            startPrimaryDrag(p, e.clientY);
                          }}
                          onTouchStart={(e) => {
                            e.stopPropagation();
                            if (e.cancelable) e.preventDefault();
                            if (e.touches[0]) {
                              startPrimaryDrag(p, e.touches[0].clientY);
                            }
                          }}
                        >
                          <rect
                            x="-16"
                            y="-8"
                            width="32"
                            height="16"
                            rx="4"
                            fill="#0F172A"
                            stroke={delta !== 0 ? '#F59E0B' : '#64748B'}
                            strokeWidth={delta !== 0 ? '1.2' : '1'}
                            className="hover:stroke-white transition-colors shadow-md"
                          />
                          <text
                            x="0"
                            y="3.5"
                            textAnchor="middle"
                            fill={delta !== 0 ? '#FCD34D' : '#FFFFFF'}
                            fontSize="8"
                            fontWeight="bold"
                            className="pointer-events-none font-mono"
                          >
                            {node.pct}%
                          </text>
                        </g>
                      )}
                    </g>
                  );
                })}
              </g>
            );
          })}

          {/* Inter-Round Excluded Party Labels at Bottom of Sankey (Short Party Names) */}
          {simulation.stages.slice(1).map((stage, sIdx) => {
            if (!stage.eliminatedParty) return null;
            const xLeft = leftMargin + sIdx * colSpacing + nodeWidth / 2;
            const xRight = leftMargin + (sIdx + 1) * colSpacing + nodeWidth / 2;
            const midHeaderX = (xLeft + xRight) / 2;
            const partyColor =
              stage.eliminatedParty === 'VS' ? '#71717A' : getPartyColor(stage.eliminatedParty);
            const badgeText = stage.isPartialExclusion
              ? 'Excl: Minor OTH'
              : `Excl: ${getPartyCode(stage.eliminatedParty)}`;
            const badgeW = Math.max(54, Math.min(96, badgeText.length * 5.2 + 12));
            const fullTooltip =
              stage.eliminatedParty === 'OTH' && !stage.isPartialExclusion && topOtherShortName
                ? `Excluded: ${topOtherShortName} (OTH)`
                : stage.isPartialExclusion
                ? 'Excluded in Round 1: Minor OTH (< Top 5)'
                : `Excluded: ${getPartyLabel(stage.eliminatedParty)}`;

            return (
              <g key={`footer-excl-${sIdx}`}>
                <title>{fullTooltip}</title>
                <rect
                  x={midHeaderX - badgeW / 2}
                  y={exclBadgeY}
                  width={badgeW}
                  height={15}
                  rx={3.5}
                  fill="#1E293B"
                  stroke={partyColor}
                  strokeWidth="0.9"
                  strokeOpacity="0.7"
                />
                <text
                  x={midHeaderX}
                  y={exclBadgeY + 10.5}
                  textAnchor="middle"
                  fill="#F87171"
                  fontSize="8.5"
                  fontWeight="600"
                  className="font-mono"
                >
                  {badgeText}
                </text>
              </g>
            );
          })}

          {/* Mini Bar Charts under Node Columns & Ribbon Columns (Interactive where editable) */}
          {(() => {
            const partyOrder: Record<PartyGroup, number> = {
              VS: 1,
              GRN: 2,
              ALP: 3,
              OTH: 4,
              COALITION: 5,
              ON: 6,
            };

            const renderMiniBars = (
              centerX: number,
              items: Array<{ party: PartyGroup; pct: number }>,
              keyPrefix: string,
              config:
                | { mode: 'primary' }
                | { mode: 'transfer'; fromParty: PartyGroup; stageTransfers: TransferRibbon[] }
                | { mode: 'readonly' }
            ) => {
              if (items.length === 0) return null;
              const maxPct = Math.max(...items.map((i) => Math.max(0, i.pct)), 1);
              const totalH = items.length * miniBarH + (items.length - 1) * miniBarGap;
              const startX = centerX - miniBarMaxW / 2;

              return (
                <g key={keyPrefix}>
                  <line
                    x1={startX - 1.5}
                    x2={startX - 1.5}
                    y1={miniBarTopY - 1}
                    y2={miniBarTopY + totalH + 1}
                    stroke="#FFFFFF"
                    strokeOpacity={config.mode === 'readonly' ? '0.1' : '0.24'}
                    strokeWidth="1"
                  />
                  {items.map((item, idx) => {
                    const by = miniBarTopY + idx * (miniBarH + miniBarGap);
                    const val = Math.max(0, item.pct);
                    const barW =
                      val > 0 ? Math.max(1.5, (val / maxPct) * miniBarMaxW) : 0;
                    const color = item.party === 'VS' ? '#52525B' : getPartyColor(item.party);

                    const isEditable =
                      config.mode === 'primary' ||
                      (config.mode === 'transfer' && item.party !== config.fromParty);
                    const isActiveItem =
                      (config.mode === 'primary' &&
                        activeDrag?.type === 'primary' &&
                        activeDrag.party === item.party) ||
                      (config.mode === 'transfer' &&
                        activeDrag?.type === 'transfer' &&
                        activeDrag.fromParty === config.fromParty &&
                        activeDrag.toParty === item.party);

                    const handleStartDrag = (clientY: number) => {
                      if (!isEditable) return;
                      if (config.mode === 'primary') {
                        startPrimaryDrag(item.party, clientY);
                      } else if (config.mode === 'transfer') {
                        startTransferDrag(
                          config.fromParty,
                          item.party,
                          clientY,
                          item.pct,
                          config.stageTransfers
                        );
                      }
                    };

                    const tooltipText =
                      config.mode === 'primary'
                        ? `Drag ▲▼ to adjust ${getPartyCode(item.party)} primary (${item.pct}%)`
                        : config.mode === 'transfer' && isEditable
                        ? `Drag ▲▼ to adjust ${getPartyCode(config.fromParty)} → ${getPartyCode(item.party)} (${item.pct}%)`
                        : `${getPartyCode(item.party)}: ${item.pct}%`;

                    return (
                      <g
                        key={`${keyPrefix}-${item.party}`}
                        className={isEditable ? 'cursor-ns-resize touch-none select-none group' : ''}
                        style={isEditable ? { touchAction: 'none' } : undefined}
                        onMouseDown={
                          isEditable
                            ? (e) => {
                                e.stopPropagation();
                                handleStartDrag(e.clientY);
                              }
                            : undefined
                        }
                        onTouchStart={
                          isEditable
                            ? (e) => {
                                e.stopPropagation();
                                if (e.cancelable) e.preventDefault();
                                if (e.touches[0]) handleStartDrag(e.touches[0].clientY);
                              }
                            : undefined
                        }
                      >
                        <title>{tooltipText}</title>
                        {/* Expanded hit target for easy grabbing even at 0% */}
                        {isEditable && (
                          <rect
                            x={startX - 3}
                            y={by - 1}
                            width={miniBarMaxW + 6}
                            height={miniBarH + miniBarGap}
                            fill="transparent"
                          />
                        )}
                        <rect
                          x={startX}
                          y={by}
                          width={miniBarMaxW}
                          height={miniBarH}
                          rx={1}
                          fill="#FFFFFF"
                          fillOpacity={isEditable ? '0.08' : '0.04'}
                          stroke={isActiveItem ? '#FFFFFF' : 'transparent'}
                          strokeWidth={isActiveItem ? '0.8' : '0.6'}
                          className={
                            isEditable && !isActiveItem
                              ? 'transition-colors group-hover:stroke-white/40'
                              : undefined
                          }
                        />
                        {barW > 0 && (
                          <rect
                            x={startX}
                            y={by}
                            width={barW}
                            height={miniBarH}
                            rx={1}
                            fill={color}
                            fillOpacity={
                              isActiveItem ? '1' : config.mode === 'readonly' ? '0.7' : '0.94'
                            }
                          />
                        )}
                      </g>
                    );
                  })}
                </g>
              );
            };

            return (
              <g>
                {simulation.stages.map((stage, sIdx) => {
                  const centerX = leftMargin + sIdx * colSpacing + nodeWidth / 2;
                  const stageNodes = nodePositions[sIdx];
                  const items = [...stage.candidates]
                    .sort((a, b) => partyOrder[a.party] - partyOrder[b.party])
                    .map((c) => ({
                      party: c.party,
                      pct: stageNodes?.[c.party]?.pct ?? c.percentage,
                    }));
                  return renderMiniBars(
                    centerX,
                    items,
                    `mini-node-${sIdx}`,
                    sIdx === 0 ? { mode: 'primary' } : { mode: 'readonly' }
                  );
                })}

                {simulation.stages.slice(1).map((stage, sIdx) => {
                  if (!stage.eliminatedParty) return null;
                  const xLeft = leftMargin + sIdx * colSpacing + nodeWidth / 2;
                  const xRight = leftMargin + (sIdx + 1) * colSpacing + nodeWidth / 2;
                  const midX = (xLeft + xRight) / 2;
                  const items = stage.transfers
                    .filter((t) => !t.isRetained && t.toParty !== stage.eliminatedParty)
                    .sort((a, b) => partyOrder[a.toParty] - partyOrder[b.toParty])
                    .map((t) => ({ party: t.toParty, pct: t.percentageOfTransfer }));
                  return renderMiniBars(midX, items, `mini-ribbon-${sIdx}`, {
                    mode: 'transfer',
                    fromParty: stage.eliminatedParty,
                    stageTransfers: stage.transfers,
                  });
                })}
              </g>
            );
          })()}
        </svg>

        {/* Hovered Ribbon or Node Info Tooltip */}
        {(hoveredRibbon || hoveredNodeInfo) && (
          <div
            className={`absolute left-2 right-2 ${
              zeroParties.length > 0 ? 'bottom-10' : 'bottom-2'
            } bg-slate-900/90 backdrop-blur border border-white/10 px-3 py-1.5 rounded flex items-center justify-between gap-2 text-[11px] text-slate-300 pointer-events-none z-10`}
          >
            {hoveredRibbon ? (
              <>
                <div className="flex items-center gap-1.5 min-w-0">
                  <span
                    className="w-2 h-2 rounded-full border border-white/25 shrink-0"
                    style={{ backgroundColor: getPartyColor(hoveredRibbon.fromParty) }}
                  />
                  <span className="font-semibold text-white truncate">
                    {hoveredRibbon.fromParty === 'OTH' && topOtherShortName
                      ? `${topOtherShortName} (OTH)`
                      : getPartyLabel(hoveredRibbon.fromParty)}
                    {hoveredRibbon.isRetained ? ' (Continuing)' : ''}
                  </span>
                  <ArrowRight size={12} className="text-slate-500 shrink-0" />
                  <span
                    className="w-2 h-2 rounded-full border border-white/25 shrink-0"
                    style={{ backgroundColor: getPartyColor(hoveredRibbon.toParty) }}
                  />
                  <span className="font-semibold text-white truncate">
                    {hoveredRibbon.toParty === 'OTH' && topOtherShortName
                      ? `${topOtherShortName} (OTH)`
                      : getPartyLabel(hoveredRibbon.toParty)}
                  </span>
                </div>
                <div className="flex items-center gap-3 font-mono shrink-0">
                  <span>{hoveredRibbon.votes.toLocaleString()} votes</span>
                  <span className="text-amber-400 font-bold">
                    {hoveredRibbon.pct}% {hoveredRibbon.isRetained ? 'retained' : 'of flow'}
                  </span>
                </div>
              </>
            ) : hoveredNodeInfo ? (
              <>
                <div className="flex items-center gap-1.5 min-w-0">
                  <span
                    className="w-2 h-2 rounded-full border border-white/25 shrink-0"
                    style={{ backgroundColor: getPartyColor(hoveredNodeInfo.party) }}
                  />
                  <span className="font-semibold text-white truncate">
                    {hoveredNodeInfo.party === 'OTH' &&
                    formatCandidateShortName(hoveredNodeInfo.candidateName)
                      ? `${formatCandidateShortName(hoveredNodeInfo.candidateName)} (OTH)`
                      : getPartyLabel(hoveredNodeInfo.party)}
                  </span>
                  <span className="text-slate-400 shrink-0">· {hoveredNodeInfo.stageLabel}</span>
                </div>
                <div className="flex items-center gap-3 font-mono shrink-0">
                  <span>{hoveredNodeInfo.votes.toLocaleString()} votes</span>
                  <span className="text-amber-400 font-bold">{hoveredNodeInfo.pct}% share</span>
                </div>
              </>
            ) : null}
          </div>
        )}

        {/* 0% or Dropped-off Parties Badge Buttons at the bottom of the Sankey container */}
        {zeroParties.length > 0 && (
          <div className="mt-2 pt-1.5 border-t border-white/10 flex items-center gap-1.5 px-1 flex-wrap">
            {zeroParties.map((p) => {
              const color = getPartyColor(p);
              const code = getPartyCode(p);
              const isDarkParty = p === 'VS';
              return (
                <button
                  key={p}
                  id={`restore-party-badge-${p.toLowerCase()}`}
                  onClick={() => handlePutPartyBack(p)}
                  className="inline-flex items-center justify-center px-2 py-0.5 rounded text-[10px] font-bold tracking-tight border transition-all cursor-pointer shadow-sm hover:brightness-125 active:scale-95"
                  style={{
                    backgroundColor: isDarkParty ? '#27272A' : `${color}20`,
                    borderColor: isDarkParty ? '#71717A' : `${color}60`,
                    color: isDarkParty ? '#F4F4F5' : color,
                  }}
                  title={`Restore ${getPartyLabel(p)} with 1% primary`}
                >
                  + {code}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Scope Banner, Model Checkboxes & Reset Button */}
      <div className="flex flex-col gap-2.5 p-3 rounded-lg bg-white/5 border border-white/10">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-col min-w-0">
            <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">
              Active Elimination Flow Scope
            </span>
            <span className="text-sm font-semibold text-white flex items-center gap-2 flex-wrap">
              <span>{scopeTitle}</span>
              <span className="text-[11px] text-slate-400 font-mono font-normal">
                · {baseline.seatCount} {baseline.seatCount === 1 ? 'Seat' : 'Seats'}
              </span>
            </span>
          </div>

          <button
            type="button"
            id="btn-reset-sankey-flows"
            onClick={() => {
              setActiveDrag(null);
              setHoveredRibbon(null);
              setHoveredNode(null);
              onResetDeltas();
            }}
            className="flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 rounded transition-all cursor-pointer shrink-0"
            title="Reset all custom primary and preference adjustments for this seat to baseline"
          >
            <RotateCcw size={11} />
            <span>Reset Flows</span>
          </button>
        </div>

        {/* Sankey Checkboxes Row */}
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 pt-2 border-t border-white/5">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
            <label
              htmlFor="chk-sankey-exclude-other-first"
              className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-200 cursor-pointer select-none"
              title="Force all OTH votes to be excluded in Round 1"
            >
              <input
                id="chk-sankey-exclude-other-first"
                type="checkbox"
                checked={excludeOtherFirst}
                onChange={(e) => handleToggleExcludeOtherFirst(e.target.checked)}
                className="w-3.5 h-3.5 rounded border-white/25 bg-[#0D1117] accent-amber-500 cursor-pointer"
              />
              <span>Exclude OTH first</span>
            </label>

            <label
              htmlFor="chk-sankey-auto-rebalance"
              className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-200 cursor-pointer select-none"
              title="When checked, dragging a Round 1 primary node proportionally rebalances other parties to keep total at 100%. Uncheck to adjust independently."
            >
              <input
                id="chk-sankey-auto-rebalance"
                type="checkbox"
                checked={autoRebalance}
                onChange={(e) => handleToggleAutoRebalance(e.target.checked)}
                className="w-3.5 h-3.5 rounded border-white/25 bg-[#0D1117] accent-amber-500 cursor-pointer"
              />
              <span>Auto-rebalance</span>
            </label>

            {!autoRebalance && Math.abs(primarySumPct - 100) >= 0.2 && (
              <span className="text-[10px] font-mono text-amber-300 tabular-nums">
                1st Pref sum: {primarySumPct.toFixed(1)}%
              </span>
            )}
          </div>

          {firstStageStatusNote && (
            <span className="text-[10px] text-slate-400">
              {firstStageStatusNote}
            </span>
          )}
        </div>
      </div>

      {/* Missing Official Preference Distribution Note */}
      {baseline.seatData && !baseline.seatData.hasOfficialDistribution && (
        <div
          id="sankey-missing-dist-note"
          className="flex items-start gap-2 p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/25 text-amber-200/95 text-[11px] leading-relaxed"
        >
          <Info size={14} className="shrink-0 mt-0.5 text-amber-400" />
          <span>
            <strong>Estimated Preference Flows:</strong>{' '}
            {baselineYear === '2026'
              ? (() => {
                  const publishedCount =
                    getScopeBaselineData(null, '2026').officialDistributionSeatCount;
                  const hasFinalTwo = (baseline.seatData?.finalTwo?.length ?? 0) >= 2;
                  return hasFinalTwo
                    ? `Official VEC 2026 first-preference votes and 2CP totals are loaded for this district, but the full round-by-round distribution was not published on the VEC page. Transfer flows are seeded from the 2026 VEC statewide observed averages (across the ${publishedCount} published districts) and calibrated to match the official 2CP result.`
                    : `Official VEC 2026 first-preference votes are loaded for this district, but neither 2CP totals nor the full round-by-round distribution were published on the VEC page. Transfer flows use the 2026 VEC statewide observed averages (across the ${publishedCount} published districts).`;
                })()
              : 'Official VEC 2022 first-preference votes and 2CP totals are loaded for this district, but a full round-by-round distribution table was unavailable. Transfer flows are seeded from VEC 2022 statewide averages (with AEC Senate benchmarks for One Nation and 2026 VEC averages for Vic Socialists) and calibrated to match the official 2CP result.'}
          </span>
        </div>
      )}

      {/* Outcome Summary Card */}
      <div className="flex items-center justify-between p-3 rounded-lg bg-white/5 border border-white/10">
        <div className="flex items-center gap-2.5">
          <div
            className="w-3.5 h-3.5 rounded-full border border-white/25"
            style={{ backgroundColor: getPartyColor(simulation.winner) }}
          />
          <div className="flex flex-col">
            <span className="text-[10px] uppercase tracking-wider text-slate-400">
              Projected 2CP Winner
            </span>
            <span className="text-sm font-bold text-white">
              {simulation.winner === 'OTH' && topOtherShortName
                ? `${topOtherShortName} (OTH)`
                : getPartyLabel(simulation.winner)}{' '}
              by {simulation.winningMargin}%
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 text-right text-[11px] font-mono">
          <div className="flex flex-col">
            <span className="text-slate-400 text-[10px]">
              {simulation.winner === 'OTH' && topOtherShortName
                ? `${topOtherShortName} (OTH)`
                : getPartyLabel(simulation.winner)}
            </span>
            <span className="font-bold text-white">
              {simulation.finalPercentages[simulation.winner]}%
            </span>
          </div>
          <span className="text-slate-600">vs</span>
          <div className="flex flex-col">
            <span className="text-slate-400 text-[10px]">
              {simulation.runnerUp === 'OTH' && topOtherShortName
                ? `${topOtherShortName} (OTH)`
                : getPartyLabel(simulation.runnerUp)}
            </span>
            <span className="font-bold text-slate-300">
              {simulation.finalPercentages[simulation.runnerUp]}%
            </span>
          </div>
        </div>
      </div>

      {/* Instruction Tips */}
      <div className="flex items-start gap-2 p-2.5 rounded bg-blue-500/10 border border-blue-500/20 text-blue-300 text-[11px] leading-relaxed">
        <Info size={14} className="shrink-0 mt-0.5 text-blue-400" />
        <span>
          <strong>District Sankey Controls:</strong> Drag primary badges on Round 1 to shift first-preference votes, or drag transfer ribbon percentages to tune distributions. Non-Top-5 minor OTH candidates distribute at Round 1 while any single Top-5 OTH candidate continues through the rounds.
        </span>
      </div>
    </div>
  );
};
