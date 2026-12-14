/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import { Electorate, PARTIES, PartyCode } from '../data';

interface ParliamentBalanceBarProps {
  electorates: (Electorate & { currentParty: PartyCode; margin: number })[];
}

export const ParliamentBalanceBar: React.FC<ParliamentBalanceBarProps> = ({ electorates }) => {
  const partyCounts = useMemo(() => {
    const counts: Record<PartyCode, number> = {
      VS: 0,
      GRN: 0,
      ALP: 0,
      IND: 0,
      LIB: 0,
      NAT: 0,
      ON: 0,
    };
    electorates.forEach((e) => {
      counts[e.currentParty] = (counts[e.currentParty] || 0) + 1;
    });
    return counts;
  }, [electorates]);

  return (
    <div
      id="section-parliament-balance"
      className="sticky top-0 z-20 bg-[#161B22]/95 backdrop-blur-md rounded-lg border-subtle px-4 py-3 shadow-lg shadow-black/30 flex flex-col gap-1.5"
    >
      <div className="flex items-center justify-between text-[11px] font-medium text-slate-400 font-sans tabular-nums">
        <span>Labor: {partyCounts.ALP}</span>
        <span className="font-bold text-white bg-white/10 px-2 py-0.5 rounded">Majority: 45 Seats</span>
        <span>LNP: {partyCounts.LIB + partyCounts.NAT}</span>
      </div>
      <div className="h-5 w-full bg-white/5 rounded-full overflow-hidden flex shadow-inner border border-white/5">
        {/* Vic Socialists block */}
        {partyCounts.VS > 0 && (
          <div
            style={{
              width: `${(partyCounts.VS / 88) * 100}%`,
              backgroundColor: PARTIES.VS.color,
            }}
            title={`Vic Socialists: ${partyCounts.VS} seats`}
            className="h-full flex items-center justify-center text-[10px] font-bold text-white transition-all duration-300 drop-shadow-sm min-w-0 overflow-hidden tabular-nums border-r border-white/25"
          >
            <span className="truncate px-0.5">{partyCounts.VS}</span>
          </div>
        )}
        {/* Greens block */}
        {partyCounts.GRN > 0 && (
          <div
            style={{
              width: `${(partyCounts.GRN / 88) * 100}%`,
              backgroundColor: PARTIES.GRN.color,
            }}
            title={`Greens: ${partyCounts.GRN} seats`}
            className="h-full flex items-center justify-center text-[10px] font-bold text-white transition-all duration-300 drop-shadow-sm min-w-0 overflow-hidden tabular-nums"
          >
            <span className="truncate px-0.5">{partyCounts.GRN}</span>
          </div>
        )}
        {/* Labor block */}
        {partyCounts.ALP > 0 && (
          <div
            style={{
              width: `${(partyCounts.ALP / 88) * 100}%`,
              backgroundColor: PARTIES.ALP.color,
            }}
            title={`Labor: ${partyCounts.ALP} seats`}
            className="h-full flex items-center justify-center text-[10px] font-bold text-white transition-all duration-300 drop-shadow-sm min-w-0 overflow-hidden tabular-nums"
          >
            <span className="truncate px-0.5">{partyCounts.ALP}</span>
          </div>
        )}
        {/* OTH block */}
        {partyCounts.IND > 0 && (
          <div
            style={{
              width: `${(partyCounts.IND / 88) * 100}%`,
              backgroundColor: PARTIES.IND.color,
            }}
            title={`OTH: ${partyCounts.IND} seats`}
            className="h-full flex items-center justify-center text-[10px] font-bold text-white transition-all duration-300 drop-shadow-sm min-w-0 overflow-hidden tabular-nums"
          >
            <span className="truncate px-0.5">{partyCounts.IND}</span>
          </div>
        )}
        {/* Liberals block */}
        {partyCounts.LIB > 0 && (
          <div
            style={{
              width: `${(partyCounts.LIB / 88) * 100}%`,
              backgroundColor: PARTIES.LIB.color,
            }}
            title={`Liberal: ${partyCounts.LIB} seats`}
            className="h-full flex items-center justify-center text-[10px] font-bold text-white transition-all duration-300 drop-shadow-sm min-w-0 overflow-hidden tabular-nums"
          >
            <span className="truncate px-0.5">{partyCounts.LIB}</span>
          </div>
        )}
        {/* Nationals block */}
        {partyCounts.NAT > 0 && (
          <div
            style={{
              width: `${(partyCounts.NAT / 88) * 100}%`,
              backgroundColor: PARTIES.NAT.color,
            }}
            title={`National: ${partyCounts.NAT} seats`}
            className="h-full flex items-center justify-center text-[10px] font-bold text-white transition-all duration-300 drop-shadow-sm min-w-0 overflow-hidden tabular-nums"
          >
            <span className="truncate px-0.5">{partyCounts.NAT}</span>
          </div>
        )}
        {/* One Nation block */}
        {partyCounts.ON > 0 && (
          <div
            style={{
              width: `${(partyCounts.ON / 88) * 100}%`,
              backgroundColor: PARTIES.ON.color,
            }}
            title={`One Nation: ${partyCounts.ON} seats`}
            className="h-full flex items-center justify-center text-[10px] font-bold text-white transition-all duration-300 drop-shadow-sm min-w-0 overflow-hidden tabular-nums"
          >
            <span className="truncate px-0.5">{partyCounts.ON}</span>
          </div>
        )}
      </div>
    </div>
  );
};
