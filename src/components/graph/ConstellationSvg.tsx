"use client";

import React, { useMemo } from "react";
import type { GraphConcept, GraphEdge } from "./KnowledgeGraphClient";

const CATEGORY_COLORS: Record<string, string> = {
  Metaphysics: "#C9A45C",
  Consciousness: "#8B5CF6",
  Cosmology: "#3B82F6",
  Practice: "#14B8A6",
  Tradition: "#F43F5E",
  History: "#D97706",
};

export function ConstellationSvg({
  concepts,
  edges,
  selectedSlug,
  onSelectSlug,
}: {
  concepts: GraphConcept[];
  edges: GraphEdge[];
  selectedSlug: string;
  onSelectSlug: (slug: string) => void;
}) {
  const layout = useMemo(() => {
    const cx = 310;
    const cy = 230;

    // Count mentions per concept & build co-occurrence pairs across lessons
    const counts = new Map<string, number>();
    const lessonsByConcept = new Map<string, Set<string>>();
    for (const e of edges) {
      counts.set(e.conceptId, (counts.get(e.conceptId) ?? 0) + 1);
      const s = lessonsByConcept.get(e.conceptId) ?? new Set<string>();
      s.add(e.lessonId);
      lessonsByConcept.set(e.conceptId, s);
    }

    // Group into concentric orbits by category
    const inner = concepts.filter((c) => c.category === "Metaphysics");
    const middle = concepts.filter((c) =>
      ["Consciousness", "Cosmology"].includes(c.category)
    );
    const outer = concepts.filter(
      (c) => !["Metaphysics", "Consciousness", "Cosmology"].includes(c.category)
    );

    const placeRing = (
      items: GraphConcept[],
      rx: number,
      ry: number,
      offsetAngle: number
    ) =>
      items.map((c, idx) => {
        const angle = offsetAngle + (idx / Math.max(1, items.length)) * Math.PI * 2;
        const count = counts.get(c.id) ?? 1;
        return {
          concept: c,
          x: cx + Math.cos(angle) * rx,
          y: cy + Math.sin(angle) * ry,
          r: Math.min(16, Math.max(7, 6 + Math.sqrt(count) * 0.7)),
          count,
        };
      });

    const nodes = [
      ...placeRing(inner, 78, 62, -Math.PI / 2),
      ...placeRing(middle, 162, 125, -Math.PI / 3),
      ...placeRing(outer, 248, 184, 0.2),
    ];

    const nodeById = new Map(nodes.map((n) => [n.concept.id, n]));

    // Build top co-occurrence links (shared lessons >= 20)
    const links: { from: string; to: string; weight: number }[] = [];
    for (let i = 0; i < concepts.length; i++) {
      for (let j = i + 1; j < concepts.length; j++) {
        const a = concepts[i].id;
        const b = concepts[j].id;
        const setA = lessonsByConcept.get(a);
        const setB = lessonsByConcept.get(b);
        if (!setA || !setB) continue;
        let shared = 0;
        for (const lid of setA) {
          if (setB.has(lid)) shared++;
        }
        if (shared >= 18) {
          links.push({ from: a, to: b, weight: shared });
        }
      }
    }

    return { nodes, nodeById, links };
  }, [concepts, edges]);

  const activeNode = layout.nodes.find((n) => n.concept.slug === selectedSlug);
  const connectedIds = useMemo(() => {
    const s = new Set<string>();
    if (!activeNode) return s;
    for (const l of layout.links) {
      if (l.from === activeNode.concept.id) s.add(l.to);
      if (l.to === activeNode.concept.id) s.add(l.from);
    }
    return s;
  }, [activeNode, layout.links]);

  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[#0B0F17] p-3">
      <svg viewBox="0 0 620 460" className="h-[370px] w-full select-none">
        {/* Subtle orbital guides */}
        <ellipse cx="310" cy="230" rx="78" ry="62" fill="none" stroke="rgba(255,255,255,0.06)" strokeDasharray="3 4" />
        <ellipse cx="310" cy="230" rx="162" ry="125" fill="none" stroke="rgba(255,255,255,0.06)" strokeDasharray="3 4" />
        <ellipse cx="310" cy="230" rx="248" ry="184" fill="none" stroke="rgba(255,255,255,0.06)" strokeDasharray="3 4" />

        {/* Links */}
        {layout.links.map((l) => {
          const n1 = layout.nodeById.get(l.from);
          const n2 = layout.nodeById.get(l.to);
          if (!n1 || !n2) return null;
          const highlighted =
            activeNode &&
            (l.from === activeNode.concept.id || l.to === activeNode.concept.id);
          return (
            <line
              key={`${l.from}-${l.to}`}
              x1={n1.x}
              y1={n1.y}
              x2={n2.x}
              y2={n2.y}
              stroke={highlighted ? "#C9A45C" : "rgba(148,163,184,0.18)"}
              strokeWidth={highlighted ? 1.6 : 0.7}
              opacity={highlighted ? 0.85 : 0.45}
            />
          );
        })}

        {/* Nodes */}
        {layout.nodes.map((n) => {
          const isSelected = n.concept.slug === selectedSlug;
          const isNeighbor = connectedIds.has(n.concept.id);
          const color = CATEGORY_COLORS[n.concept.category] ?? "#14B8A6";
          const shortLabel = n.concept.term.split(" & ")[0].split(" (")[0];

          return (
            <g
              key={n.concept.id}
              onClick={() => onSelectSlug(n.concept.slug)}
              className="cursor-pointer"
            >
              {isSelected && (
                <circle
                  cx={n.x}
                  cy={n.y}
                  r={n.r + 6}
                  fill="none"
                  stroke="#FDE68A"
                  strokeWidth="1.8"
                  opacity="0.9"
                />
              )}
              <circle
                cx={n.x}
                cy={n.y}
                r={n.r}
                fill={color}
                stroke={isSelected ? "#FFFFFF" : isNeighbor ? "#FDE68A" : "rgba(255,255,255,0.45)"}
                strokeWidth={isSelected ? 2 : 1}
                opacity={isSelected || isNeighbor || !activeNode ? 1 : 0.55}
              />
              <text
                x={n.x}
                y={n.y + n.r + 11}
                textAnchor="middle"
                fill={isSelected ? "#FFFFFF" : isNeighbor ? "#FDE68A" : "rgba(226,232,240,0.75)"}
                fontSize={isSelected ? "9.5" : "8"}
                fontWeight={isSelected ? "700" : "500"}
                fontFamily="sans-serif"
              >
                {shortLabel}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
