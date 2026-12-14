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
  loadBundledDistrictBoundary,
} from '../services/vecLiveScraper';
import { LocateFixed, MapPin, Minus, Plus, X } from 'lucide-react';

interface VotingCentresMapProps {
  seatId: string;
  districtName: string;
  centres: LiveVecVotingCentreRow[];
}

interface PartyPrimaryShare {
  partyCode: PartyCode;
  name: string;
  color: string;
  votes: number;
  pct: number;
}

interface MappedVotingCentre {
  centre: LiveVecVotingCentreRow;
  lat: number;
  lng: number;
  totalVotes: number;
  formalVotes: number;
  parties: PartyPrimaryShare[];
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
  const ringWidth = isHighlighted ? 2.2 : isEarly ? 1.8 : 1.35;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${box}" height="${box}" viewBox="0 0 ${box} ${box}" style="display:block;filter:drop-shadow(0 2px 4px rgba(0,0,0,0.65));overflow:visible;">
    ${slicesSvg}
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${ringColor}" stroke-width="${ringWidth}" />
  </svg>`;
}

export const VotingCentresMap: React.FC<VotingCentresMapProps> = ({
  seatId,
  districtName,
  centres,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const boundaryLayerRef = useRef<L.LayerGroup | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const fittedBoundsRef = useRef<L.LatLngBounds | null>(null);
  const lastFittedSeatRef = useRef<string | null>(null);

  const [hoveredName, setHoveredName] = useState<string | null>(null);
  const [selectedName, setSelectedName] = useState<string | null>(null);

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

  // Reset hover/selection when switching districts
  useEffect(() => {
    setHoveredName(null);
    setSelectedName(null);
  }, [seatId]);

  const { mappedCentres, unmappedCount, minVotes, maxVotes } = useMemo(() => {
    const mapped: MappedVotingCentre[] = [];
    let unmapped = 0;

    centres.forEach((centre) => {
      if (typeof centre.lat !== 'number' || typeof centre.lng !== 'number') {
        unmapped += 1;
        return;
      }

      const sourceRows =
        centre.candidates.length > 0 ? centre.candidates : centre.twoCandidatePreferred;
      const grouped = new Map<PartyCode, number>();
      sourceRows.forEach((row) => {
        grouped.set(row.partyCode, (grouped.get(row.partyCode) || 0) + row.votes);
      });

      const groupedSum = Array.from(grouped.values()).reduce((s, v) => s + v, 0);
      const formalVotes = centre.formalVotes > 0 ? centre.formalVotes : groupedSum;
      const denom = formalVotes > 0 ? formalVotes : groupedSum;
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

      mapped.push({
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
  }, [centres]);

  const activeName = hoveredName || selectedName;
  const activeItem = useMemo(
    () =>
      activeName
        ? mappedCentres.find((m) => m.centre.name === activeName) || null
        : null,
    [activeName, mappedCentres]
  );

  // Initialize Leaflet map instance once
  useEffect(() => {
    const el = containerRef.current;
    if (!el || mapRef.current) return;

    const map = L.map(el, {
      center: [-37.8136, 144.9631],
      zoom: 12,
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
    };
  }, []);

  // Load district boundary polygon and fit map when seatId changes
  useEffect(() => {
    let cancelled = false;
    const map = mapRef.current;
    const boundaryLayer = boundaryLayerRef.current;
    if (!map || !boundaryLayer) return;

    boundaryLayer.clearLayers();
    lastFittedSeatRef.current = null;

    loadBundledDistrictBoundary(seatId).then((boundary) => {
      if (cancelled || !mapRef.current || !boundaryLayerRef.current) return;
      boundaryLayerRef.current.clearLayers();

      const bounds = L.latLngBounds([]);

      if (boundary && boundary.coords.length > 0) {
        boundary.coords.forEach((polygon) => {
          const latLngRings = polygon.map((ring) =>
            ring.map(([lng, lat]) => [lat, lng] as [number, number])
          );
          const polyLayer = L.polygon(latLngRings, {
            color: '#94A3B8',
            weight: 1.5,
            opacity: 0.75,
            fillColor: '#3B82F6',
            fillOpacity: 0.06,
            interactive: false,
          });
          polyLayer.addTo(boundaryLayerRef.current!);
          bounds.extend(polyLayer.getBounds());
        });
      }

      mappedCentres.forEach((m) => bounds.extend([m.lat, m.lng]));

      if (bounds.isValid()) {
        fittedBoundsRef.current = bounds;
        lastFittedSeatRef.current = seatId;
        mapRef.current.fitBounds(bounds, { padding: [22, 22], maxZoom: 14, animate: false });
      }
    });

    return () => {
      cancelled = true;
    };
  }, [seatId, mappedCentres.length > 0]);

  // Render sized pie chart markers for mapped voting centres
  useEffect(() => {
    const map = mapRef.current;
    const markersLayer = markersLayerRef.current;
    if (!map || !markersLayer) return;

    markersLayer.clearLayers();

    if (mappedCentres.length === 0) return;

    const bounds = L.latLngBounds([]);
    const denom = Math.max(1, maxVotes);

    mappedCentres.forEach((item) => {
      bounds.extend([item.lat, item.lng]);
      const diameter = Math.max(
        16,
        Math.min(44, Math.round(13 + Math.sqrt(Math.max(0, item.totalVotes) / denom) * 29))
      );
      const pad = 3;
      const box = diameter + pad * 2;
      const isEarly = item.centre.category === 'early';
      const isHighlighted = activeName === item.centre.name;

      const svgHtml = buildPieMarkerSvg(item.parties, diameter, isEarly, isHighlighted);
      const icon = L.divIcon({
        html: svgHtml,
        className: 'bg-transparent border-0',
        iconSize: [box, box],
        iconAnchor: [box / 2, box / 2],
      });

      const zIndexOffset = isHighlighted
        ? 25000
        : Math.max(0, Math.round(15000 - (item.totalVotes / denom) * 10000));

      const marker = L.marker([item.lat, item.lng], {
        icon,
        zIndexOffset,
      });

      const leader = item.parties[0];
      const leaderTxt = leader ? ` · ${leader.name} ${leader.pct.toFixed(1)}%` : '';
      const safeName = item.centre.name
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
      marker.bindTooltip(
        `<div style="font-family:Inter,system-ui,sans-serif;font-size:11px;line-height:1.3;">
          <strong>${safeName}</strong>${isEarly ? ' <span style="color:#F59E0B;">(EVC)</span>' : ''}<br/>
          <span style="color:#CBD5E1;">${formatNumber(item.totalVotes)} votes${leaderTxt}</span>
        </div>`,
        {
          className: 'vc-map-tooltip',
          direction: 'top',
          offset: [0, -(box / 2 - 1)],
          opacity: 1,
        }
      );

      marker.on('mouseover', () => setHoveredName(item.centre.name));
      marker.on('mouseout', () =>
        setHoveredName((cur) => (cur === item.centre.name ? null : cur))
      );
      marker.on('click', () =>
        setSelectedName((cur) => (cur === item.centre.name ? null : item.centre.name))
      );

      marker.addTo(markersLayer);
    });

    // Fallback fit if boundary hasn't set bounds yet for this seat
    if (lastFittedSeatRef.current !== seatId && bounds.isValid()) {
      fittedBoundsRef.current = bounds;
      lastFittedSeatRef.current = seatId;
      map.fitBounds(bounds, { padding: [22, 22], maxZoom: 14, animate: false });
    }
  }, [mappedCentres, maxVotes, activeName, seatId]);

  const handleResetView = () => {
    const map = mapRef.current;
    if (!map) return;
    if (fittedBoundsRef.current && fittedBoundsRef.current.isValid()) {
      map.fitBounds(fittedBoundsRef.current, { padding: [22, 22], maxZoom: 14 });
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
            {districtName} Voting Centres
          </span>
          <span className="text-[10px] font-mono tabular-nums text-slate-400 shrink-0">
            ({mappedCentres.length})
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-[9.5px] text-slate-400 hidden sm:inline">
            Pie = primary · Size = votes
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
              title="Fit district voting centres"
              aria-label="Fit district voting centres"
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
              {selectedName === activeItem.centre.name && (
                <button
                  type="button"
                  onClick={() => setSelectedName(null)}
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
          <span>Hover or click a pie chart pin to inspect booth primary votes.</span>
          {unmappedCount > 0 && (
            <span className="shrink-0 tabular-nums text-slate-500">
              +{unmappedCount} non-venue/declaration pools below
            </span>
          )}
        </div>
      )}
    </div>
  );
};
