/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { PARTIES, PartyCode } from '../data';
import {
  LiveVecVotingCentreRow,
  loadAllBundledDistrictBoundaries,
} from '../services/vecLiveScraper';
import { LocateFixed, MapPin, Minus, Plus, X } from 'lucide-react';

export type ScopedVotingCentreRow = LiveVecVotingCentreRow & {
  seatId?: string;
  districtName?: string;
};

interface VotingCentresMapProps {
  scopeKey: string;
  scopeLabel: string;
  boundarySeatIds: string[];
  centres: ScopedVotingCentreRow[];
  mode?: 'fp' | '2cp';
}

interface PartyPrimaryShare {
  partyCode: PartyCode;
  name: string;
  color: string;
  votes: number;
  pct: number;
}

interface MappedVotingCentre {
  uid: string;
  centre: ScopedVotingCentreRow;
  lat: number;
  lng: number;
  totalVotes: number;
  formalVotes: number;
  parties: PartyPrimaryShare[];
}

interface MarkerRecord {
  marker: L.Marker;
  item: MappedVotingCentre;
  diameter: number;
  isEarly: boolean;
  baseZIndex: number;
}

const formatNumber = (num: number) =>
  num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');

function describePieSliceSvg(
  cx: number,
  cy: number,
  r: number,
  startRad: number,
  endRad: number
): string {
  const x1 = cx + r * Math.cos(startRad);
  const y1 = cy + r * Math.sin(startRad);
  const x2 = cx + r * Math.cos(endRad);
  const y2 = cy + r * Math.sin(endRad);
  const largeArc = endRad - startRad > Math.PI ? 1 : 0;
  return `M ${cx} ${cy} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`;
}

function buildPieMarkerSvg(
  parties: PartyPrimaryShare[],
  diameter: number,
  isEarly: boolean,
  isHighlighted: boolean
): string {
  const pad = 3;
  const box = diameter + pad * 2;
  const cx = box / 2;
  const cy = box / 2;
  const r = diameter / 2;
  const total = parties.reduce((s, p) => s + p.votes, 0);

  let slicesSvg = '';
  if (total <= 0 || parties.length === 0) {
    slicesSvg = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#334155" />`;
  } else if (parties.length === 1 || parties[0].votes / total >= 0.999) {
    slicesSvg = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${parties[0].color}" />`;
  } else {
    let angle = -Math.PI / 2;
    slicesSvg = parties
      .map((p) => {
        const ratio = p.votes / total;
        const nextAngle = angle + ratio * Math.PI * 2;
        const d = describePieSliceSvg(cx, cy, r, angle, nextAngle);
        angle = nextAngle;
        return `<path d="${d}" fill="${p.color}" stroke="rgba(13,17,23,0.75)" stroke-width="0.7" />`;
      })
      .join('');
  }

  const ringColor = isHighlighted
    ? '#FFFFFF'
    : isEarly
    ? '#F59E0B'
    : 'rgba(13, 17, 23, 0.92)';
  const ringWidth = isHighlighted ? 2.2 : isEarly ? 1.8 : 1.25;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${box}" height="${box}" viewBox="0 0 ${box} ${box}" style="display:block;filter:drop-shadow(0 1px 3px rgba(0,0,0,0.6));overflow:visible;">
    ${slicesSvg}
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${ringColor}" stroke-width="${ringWidth}" />
  </svg>`;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export const VotingCentresMap: React.FC<VotingCentresMapProps> = ({
  scopeKey,
  scopeLabel,
  boundarySeatIds,
  centres,
  mode = 'fp',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const boundaryLayerRef = useRef<L.LayerGroup | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const markerRecordsRef = useRef<Map<string, MarkerRecord>>(new Map());
  const prevHighlightedUidRef = useRef<string | null>(null);
  const fittedBoundsRef = useRef<L.LatLngBounds | null>(null);
  const lastFittedScopeRef = useRef<string | null>(null);

  const [hoveredUid, setHoveredUid] = useState<string | null>(null);
  const [selectedUid, setSelectedUid] = useState<string | null>(null);

  const DEFAULT_MAP_HEIGHT = 270;
  const MIN_MAP_HEIGHT = 180;
  const MAX_MAP_HEIGHT = 720;
  const VC_MAP_HEIGHT_KEY = 'vic_sim_vc_map_height_v1';

  const [mapHeight, setMapHeight] = useState<number>(() => {
    try {
      const saved = window.localStorage.getItem(VC_MAP_HEIGHT_KEY);
      if (saved) {
        const parsed = Number.parseInt(saved, 10);
        if (!Number.isNaN(parsed)) {
          return Math.max(MIN_MAP_HEIGHT, Math.min(MAX_MAP_HEIGHT, parsed));
        }
      }
    } catch {
      // Ignore storage failures
    }
    return DEFAULT_MAP_HEIGHT;
  });
  const [isResizingHeight, setIsResizingHeight] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(VC_MAP_HEIGHT_KEY, String(mapHeight));
    } catch {
      // Ignore storage failures
    }
  }, [mapHeight]);

  const handleHeightPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    const startY = e.clientY;
    const startHeight = mapHeight;
    setIsResizingHeight(true);

    const onMove = (moveEvt: PointerEvent) => {
      const next = Math.round(
        Math.max(
          MIN_MAP_HEIGHT,
          Math.min(MAX_MAP_HEIGHT, startHeight + (moveEvt.clientY - startY))
        )
      );
      setMapHeight(next);
    };

    const onUp = () => {
      setIsResizingHeight(false);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  // Reset hover/selection when switching scopes
  useEffect(() => {
    setHoveredUid(null);
    setSelectedUid(null);
  }, [scopeKey]);

  const { mappedCentres, unmappedCount, minVotes, maxVotes } = useMemo(() => {
    const mapped: MappedVotingCentre[] = [];
    let unmapped = 0;

    centres.forEach((centre, idx) => {
      if (typeof centre.lat !== 'number' || typeof centre.lng !== 'number') {
        unmapped += 1;
        return;
      }

      const sourceRows =
        mode === '2cp' && centre.twoCandidatePreferred.length > 0
          ? centre.twoCandidatePreferred
          : centre.candidates.length > 0
          ? centre.candidates
          : centre.twoCandidatePreferred;
      const grouped = new Map<PartyCode, number>();
      sourceRows.forEach((row) => {
        grouped.set(row.partyCode, (grouped.get(row.partyCode) || 0) + row.votes);
      });

      const groupedSum = Array.from(grouped.values()).reduce((s, v) => s + v, 0);
      const formalVotes = centre.formalVotes > 0 ? centre.formalVotes : groupedSum;
      const denom =
        mode === '2cp' && centre.twoCandidatePreferred.length > 0
          ? groupedSum
          : formalVotes > 0
          ? formalVotes
          : groupedSum;
      const totalVotes =
        centre.totalVotes > 0
          ? centre.totalVotes
          : formalVotes > 0
          ? formalVotes
          : groupedSum;

      const parties: PartyPrimaryShare[] = Array.from(grouped.entries())
        .filter(([, votes]) => votes > 0)
        .map(([partyCode, votes]) => ({
          partyCode,
          name: PARTIES[partyCode].name,
          color: PARTIES[partyCode].color,
          votes,
          pct: denom > 0 ? (votes / denom) * 100 : 0,
        }))
        .sort((a, b) => b.votes - a.votes || a.partyCode.localeCompare(b.partyCode));

      const uid = centre.seatId
        ? `${centre.seatId}::${centre.name}`
        : `${centre.name}::${idx}`;

      mapped.push({
        uid,
        centre,
        lat: centre.lat,
        lng: centre.lng,
        totalVotes,
        formalVotes,
        parties,
      });
    });

    const positives = mapped.map((m) => m.totalVotes).filter((v) => v > 0);
    return {
      mappedCentres: mapped,
      unmappedCount: unmapped,
      minVotes: positives.length > 0 ? Math.min(...positives) : 0,
      maxVotes: positives.length > 0 ? Math.max(...positives) : 1,
    };
  }, [centres, mode]);

  const activeUid = hoveredUid || selectedUid;
  const activeItem = useMemo(
    () =>
      activeUid
        ? mappedCentres.find((m) => m.uid === activeUid) || null
        : null,
    [activeUid, mappedCentres]
  );

  // Initialize Leaflet map instance once
  useEffect(() => {
    const el = containerRef.current;
    if (!el || mapRef.current) return;

    const map = L.map(el, {
      center: [-37.8136, 144.9631],
      zoom: 11,
      zoomControl: false,
      attributionControl: true,
    });

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      className: 'vc-osm-dark-tiles',
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors',
    }).addTo(map);

    map.attributionControl.setPrefix(false);

    boundaryLayerRef.current = L.layerGroup().addTo(map);
    markersLayerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    const resizeObserver = new ResizeObserver(() => {
      map.invalidateSize({ animate: false });
    });
    resizeObserver.observe(el);

    return () => {
      resizeObserver.disconnect();
      map.remove();
      mapRef.current = null;
      boundaryLayerRef.current = null;
      markersLayerRef.current = null;
      markerRecordsRef.current.clear();
    };
  }, []);

  const boundaryKey = boundarySeatIds.join(',');

  // Load district boundary polygons and fit map when scope changes
  useEffect(() => {
    let cancelled = false;
    const map = mapRef.current;
    const boundaryLayer = boundaryLayerRef.current;
    if (!map || !boundaryLayer) return;

    boundaryLayer.clearLayers();
    lastFittedScopeRef.current = null;

    loadAllBundledDistrictBoundaries().then((allBoundaries) => {
      if (cancelled || !mapRef.current || !boundaryLayerRef.current) return;
      boundaryLayerRef.current.clearLayers();

      const bounds = L.latLngBounds([]);
      const isSingleSeat = boundarySeatIds.length === 1;

      boundarySeatIds.forEach((seatId) => {
        const boundary = allBoundaries[seatId];
        if (!boundary || boundary.coords.length === 0) return;

        boundary.coords.forEach((polygon) => {
          const latLngRings = polygon.map((ring) =>
            ring.map(([lng, lat]) => [lat, lng] as [number, number])
          );
          const polyLayer = L.polygon(latLngRings, {
            color: isSingleSeat ? '#94A3B8' : '#64748B',
            weight: isSingleSeat ? 1.5 : 0.9,
            opacity: isSingleSeat ? 0.75 : 0.5,
            fillColor: '#3B82F6',
            fillOpacity: isSingleSeat ? 0.06 : 0.03,
            interactive: false,
          });
          polyLayer.addTo(boundaryLayerRef.current!);
          bounds.extend(polyLayer.getBounds());
        });
      });

      mappedCentres.forEach((m) => bounds.extend([m.lat, m.lng]));

      if (bounds.isValid()) {
        fittedBoundsRef.current = bounds;
        lastFittedScopeRef.current = scopeKey;
        mapRef.current.fitBounds(bounds, {
          padding: [22, 22],
          maxZoom: isSingleSeat ? 14 : 12,
          animate: false,
        });
      }
    });

    return () => {
      cancelled = true;
    };
  }, [scopeKey, boundaryKey, mappedCentres.length > 0]);

  // Render sized pie chart markers for mapped voting centres
  useEffect(() => {
    const map = mapRef.current;
    const markersLayer = markersLayerRef.current;
    if (!map || !markersLayer) return;

    markersLayer.clearLayers();
    markerRecordsRef.current.clear();
    prevHighlightedUidRef.current = null;

    if (mappedCentres.length === 0) return;

    const bounds = L.latLngBounds([]);
    const denom = Math.max(1, maxVotes);
    const isDense = mappedCentres.length > 120;
    const minDiam = isDense ? 10 : 16;
    const maxDiam = isDense ? 28 : 44;

    mappedCentres.forEach((item) => {
      bounds.extend([item.lat, item.lng]);
      const diameter = Math.max(
        minDiam,
        Math.min(
          maxDiam,
          Math.round(minDiam - 2 + Math.sqrt(Math.max(0, item.totalVotes) / denom) * (maxDiam - minDiam + 2))
        )
      );
      const pad = 3;
      const box = diameter + pad * 2;
      const isEarly = item.centre.category === 'early';
      const baseZIndex = Math.max(0, Math.round(15000 - (item.totalVotes / denom) * 10000));

      const svgHtml = buildPieMarkerSvg(item.parties, diameter, isEarly, false);
      const icon = L.divIcon({
        html: svgHtml,
        className: 'bg-transparent border-0',
        iconSize: [box, box],
        iconAnchor: [box / 2, box / 2],
      });

      const marker = L.marker([item.lat, item.lng], {
        icon,
        zIndexOffset: baseZIndex,
      });

      const leader = item.parties[0];
      const leaderTxt = leader ? ` · ${leader.name} ${leader.pct.toFixed(1)}%` : '';
      const safeName = escapeHtml(item.centre.name);
      const safeDistrict = item.centre.districtName
        ? ` <span style="color:#94A3B8;">(${escapeHtml(item.centre.districtName)})</span>`
        : '';

      marker.bindTooltip(
        `<div style="font-family:Inter,system-ui,sans-serif;font-size:11px;line-height:1.3;">
          <strong>${safeName}</strong>${safeDistrict}${isEarly ? ' <span style="color:#F59E0B;">(EVC)</span>' : ''}<br/>
          <span style="color:#CBD5E1;">${formatNumber(item.totalVotes)} votes${leaderTxt}</span>
        </div>`,
        {
          className: 'vc-map-tooltip',
          direction: 'top',
          offset: [0, -(box / 2 - 1)],
          opacity: 1,
        }
      );

      marker.on('mouseover', () => setHoveredUid(item.uid));
      marker.on('mouseout', () =>
        setHoveredUid((cur) => (cur === item.uid ? null : cur))
      );
      marker.on('click', () =>
        setSelectedUid((cur) => (cur === item.uid ? null : item.uid))
      );

      marker.addTo(markersLayer);
      markerRecordsRef.current.set(item.uid, {
        marker,
        item,
        diameter,
        isEarly,
        baseZIndex,
      });
    });

    if (lastFittedScopeRef.current !== scopeKey && bounds.isValid()) {
      fittedBoundsRef.current = bounds;
      lastFittedScopeRef.current = scopeKey;
      map.fitBounds(bounds, {
        padding: [22, 22],
        maxZoom: boundarySeatIds.length === 1 ? 14 : 12,
        animate: false,
      });
    }
  }, [mappedCentres, maxVotes, scopeKey]);

  // Incrementally update only previously/newly highlighted markers on hover/select
  useEffect(() => {
    const prevUid = prevHighlightedUidRef.current;
    if (prevUid && prevUid !== activeUid) {
      const prevRec = markerRecordsRef.current.get(prevUid);
      if (prevRec) {
        const box = prevRec.diameter + 6;
        prevRec.marker.setIcon(
          L.divIcon({
            html: buildPieMarkerSvg(prevRec.item.parties, prevRec.diameter, prevRec.isEarly, false),
            className: 'bg-transparent border-0',
            iconSize: [box, box],
            iconAnchor: [box / 2, box / 2],
          })
        );
        prevRec.marker.setZIndexOffset(prevRec.baseZIndex);
      }
    }

    if (activeUid) {
      const nextRec = markerRecordsRef.current.get(activeUid);
      if (nextRec) {
        const box = nextRec.diameter + 6;
        nextRec.marker.setIcon(
          L.divIcon({
            html: buildPieMarkerSvg(nextRec.item.parties, nextRec.diameter, nextRec.isEarly, true),
            className: 'bg-transparent border-0',
            iconSize: [box, box],
            iconAnchor: [box / 2, box / 2],
          })
        );
        nextRec.marker.setZIndexOffset(25000);
      }
    }

    prevHighlightedUidRef.current = activeUid;
  }, [activeUid, mappedCentres]);

  const handleResetView = () => {
    const map = mapRef.current;
    if (!map) return;
    if (fittedBoundsRef.current && fittedBoundsRef.current.isValid()) {
      map.fitBounds(fittedBoundsRef.current, {
        padding: [22, 22],
        maxZoom: boundarySeatIds.length === 1 ? 14 : 12,
      });
    }
  };

  if (mappedCentres.length === 0) {
    return null;
  }

  return (
    <div className="p-2.5 rounded border border-white/10 bg-[#0D1117]/80 space-y-2">
      {/* Map Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 min-h-[16px]">
        <div className="flex items-center gap-1.5 min-w-0">
          <MapPin size={12} className="text-amber-400 shrink-0" />
          <span className="text-[10.5px] font-semibold text-slate-200 truncate">
            {scopeLabel} Voting Centres
          </span>
          <span className="text-[10px] font-mono tabular-nums text-slate-400 shrink-0">
            ({formatNumber(mappedCentres.length)})
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-[9.5px] text-slate-400 hidden sm:inline">
            Pie = {mode === '2cp' ? '2CP' : 'primary'} · Size = votes
          </span>
          <div className="inline-flex items-center rounded border border-white/10 bg-white/5 p-0.5 text-[9.5px]">
            <button
              type="button"
              onClick={() => setMapHeight((h) => Math.max(MIN_MAP_HEIGHT, h - 40))}
              disabled={mapHeight <= MIN_MAP_HEIGHT}
              title="Decrease voting centre map height"
              aria-label="Decrease voting centre map height"
              className="px-1 py-0.5 rounded-sm text-slate-300 hover:text-white hover:bg-white/10 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
            >
              <Minus size={10} />
            </button>
            <button
              type="button"
              onClick={() => setMapHeight(DEFAULT_MAP_HEIGHT)}
              title="Reset voting centre map height"
              className="px-1.5 py-0.5 font-mono tabular-nums text-[9.5px] text-slate-300 hover:text-amber-300 cursor-pointer transition-colors"
            >
              {mapHeight}px
            </button>
            <button
              type="button"
              onClick={() => setMapHeight((h) => Math.min(MAX_MAP_HEIGHT, h + 40))}
              disabled={mapHeight >= MAX_MAP_HEIGHT}
              title="Increase voting centre map height"
              aria-label="Increase voting centre map height"
              className="px-1 py-0.5 rounded-sm text-slate-300 hover:text-white hover:bg-white/10 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
            >
              <Plus size={10} />
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Leaflet Map Canvas + Bottom Drag-to-Resize Handle */}
      <div className="flex flex-col">
        <div
          className="relative w-full rounded-t overflow-hidden border border-white/10 bg-[#090D14]"
          style={{ height: `${mapHeight}px` }}
        >
          <div ref={containerRef} className="w-full h-full z-0" />

          {/* Custom Zoom & Fit Controls */}
          <div className="absolute top-2 right-2 z-[400] flex flex-col gap-1">
            <button
              type="button"
              onClick={() => mapRef.current?.zoomIn()}
              title="Zoom in"
              aria-label="Zoom in"
              className="w-7 h-7 rounded bg-[#161B22]/90 hover:bg-[#1F2937] border border-white/15 text-slate-200 flex items-center justify-center shadow cursor-pointer transition-colors"
            >
              <Plus size={13} />
            </button>
            <button
              type="button"
              onClick={() => mapRef.current?.zoomOut()}
              title="Zoom out"
              aria-label="Zoom out"
              className="w-7 h-7 rounded bg-[#161B22]/90 hover:bg-[#1F2937] border border-white/15 text-slate-200 flex items-center justify-center shadow cursor-pointer transition-colors"
            >
              <Minus size={13} />
            </button>
            <button
              type="button"
              onClick={handleResetView}
              title="Fit voting centres in view"
              aria-label="Fit voting centres in view"
              className="w-7 h-7 rounded bg-[#161B22]/90 hover:bg-[#1F2937] border border-white/15 text-amber-300 flex items-center justify-center shadow cursor-pointer transition-colors"
            >
              <LocateFixed size={13} />
            </button>
          </div>

          {/* Size & EVC Ring Key */}
          <div className="absolute bottom-2 left-2 z-[400] pointer-events-none flex items-center gap-2 px-2 py-1 rounded bg-[#0D1117]/88 border border-white/10 text-[9px] text-slate-300 backdrop-blur-xs">
            <span className="inline-flex items-center gap-1 tabular-nums">
              <span className="w-2 h-2 rounded-full border border-slate-400/70 bg-slate-500/40 inline-block" />
              <span>{formatNumber(minVotes)}</span>
            </span>
            <span className="text-slate-600">–</span>
            <span className="inline-flex items-center gap-1 tabular-nums">
              <span className="w-3.5 h-3.5 rounded-full border border-slate-400/70 bg-slate-500/40 inline-block" />
              <span>{formatNumber(maxVotes)} votes</span>
            </span>
            <span className="text-slate-600">|</span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full border border-amber-400 bg-transparent inline-block" />
              <span>EVC</span>
            </span>
          </div>
        </div>

        <div
          role="separator"
          aria-orientation="horizontal"
          aria-label="Resize voting centre map height"
          title="Drag vertically to resize map height · Double-click to reset"
          onPointerDown={handleHeightPointerDown}
          onDoubleClick={() => setMapHeight(DEFAULT_MAP_HEIGHT)}
          className={`group h-3 rounded-b border-x border-b border-white/10 flex items-center justify-center cursor-row-resize select-none touch-none transition-colors ${
            isResizingHeight
              ? 'bg-amber-500/20'
              : 'bg-white/[0.03] hover:bg-amber-500/15'
          }`}
        >
          <span
            className={`w-10 h-1 rounded-full transition-colors ${
              isResizingHeight
                ? 'bg-amber-400'
                : 'bg-white/20 group-hover:bg-amber-400/80'
            }`}
          />
        </div>
      </div>

      {/* Selected / Hovered Voting Centre Detail Strip */}
      {activeItem ? (
        <div className="p-2 rounded border border-white/10 bg-white/[0.04] space-y-1.5">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[11px] font-bold text-white truncate">
                  {activeItem.centre.name}
                </span>
                {activeItem.centre.districtName && (
                  <span className="text-[9px] font-semibold px-1.5 py-0.2 rounded bg-white/10 text-slate-300 border border-white/10">
                    {activeItem.centre.districtName}
                  </span>
                )}
                {activeItem.centre.category === 'early' && (
                  <span className="text-[9px] font-semibold px-1.5 py-0.2 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30">
                    Early Voting
                  </span>
                )}
              </div>
              {(activeItem.centre.venue || activeItem.centre.address) && (
                <p className="text-[9.5px] text-slate-400 truncate mt-0.5">
                  {[activeItem.centre.venue, activeItem.centre.address].filter(Boolean).join(' · ')}
                </p>
              )}
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="text-[10px] font-mono font-semibold tabular-nums text-slate-200">
                {formatNumber(activeItem.totalVotes)} votes
              </span>
              {selectedUid === activeItem.uid && (
                <button
                  type="button"
                  onClick={() => setSelectedUid(null)}
                  aria-label="Close centre details"
                  className="text-slate-400 hover:text-white cursor-pointer"
                >
                  <X size={12} />
                </button>
              )}
            </div>
          </div>

          {activeItem.parties.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {activeItem.parties.map((p) => (
                <span
                  key={p.partyCode}
                  className="inline-flex items-center gap-1 text-[9.5px] font-mono tabular-nums px-1.5 py-0.5 rounded bg-black/40 border border-white/10 text-slate-200"
                >
                  <span
                    className="w-2 h-2 rounded-xs shrink-0"
                    style={{
                      backgroundColor: p.color,
                      border: p.partyCode === 'VS' ? '1px solid #71717A' : undefined,
                    }}
                  />
                  <span className="font-sans text-slate-300">{p.name}</span>
                  <span className="font-semibold text-white">{p.pct.toFixed(1)}%</span>
                  <span className="text-slate-400">({formatNumber(p.votes)})</span>
                </span>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="flex items-center justify-between gap-2 text-[9.5px] text-slate-400 px-0.5">
          <span>Hover or click a pie chart pin to inspect booth votes.</span>
          {unmappedCount > 0 && (
            <span className="shrink-0 tabular-nums text-slate-500">
              +{formatNumber(unmappedCount)} non-venue/declaration pools below
            </span>
          )}
        </div>
      )}
    </div>
  );
};
