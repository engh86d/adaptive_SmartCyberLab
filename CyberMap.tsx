import { useEffect, useRef, useState, useMemo } from "react";
import * as d3 from "d3";
import { feature } from "topojson-client";

// ===== Types =====
interface AttackSource {
  name: string;
  count: number;
  lat: number;
  lon: number;
}

interface TargetNode {
  name: string;
  count: number;
  lat: number;
  lon: number;
}

interface VisualizationData {
  attackSources: AttackSource[];
  targetNodes: TargetNode[];
  totalHackers: number;
  totalNodes: number;
}

interface CyberMapProps {
  visualizationData?: VisualizationData;
}

// ===== Default Data =====
const DEFAULT_DATA: VisualizationData = {
  attackSources: [
    { name: "China", count: 234, lat: 35.8617, lon: 104.1954 },
    { name: "Russia", count: 189, lat: 61.524, lon: 105.3188 },
    { name: "USA", count: 145, lat: 37.0902, lon: -95.7129 },
    { name: "Iran", count: 98, lat: 32.4279, lon: 53.688 },
    { name: "North Korea", count: 67, lat: 40.3399, lon: 127.5101 },
    { name: "Brazil", count: 56, lat: -14.235, lon: -51.9253 },
    { name: "India", count: 43, lat: 20.5937, lon: 78.9629 },
    { name: "Nigeria", count: 38, lat: 9.082, lon: 8.6753 },
  ],
  targetNodes: [
    { name: "Bank of America", count: 156, lat: 28.5383, lon: -81.3792 },
    { name: "Microsoft", count: 134, lat: 47.6062, lon: -122.3321 },
    { name: "Google", count: 98, lat: 37.422, lon: -122.084 },
    { name: "ARAMCO", count: 87, lat: 26.2172, lon: 50.1971 },
    { name: "Deutsche Bank", count: 76, lat: 50.1109, lon: 8.6821 },
    { name: "Samsung", count: 65, lat: 37.5665, lon: 126.978 },
  ],
  totalHackers: 1234,
  totalNodes: 567,
};

const ATTACK_COLORS = [
  "#ff0000",
  "#ff6600",
  "#ffcc00",
  "#00ff00",
  "#0099ff",
  "#ff00ff",
];
const TIMELINE_OPTIONS = [
  { label: "10 minutes", value: 10 },
  { label: "1 hour", value: 60 },
  { label: "12 hours", value: 720 },
  { label: "1 day", value: 1440 },
];

// ===== Globe Component =====
function Globe({
  data,
  width,
  height,
}: {
  data: VisualizationData;
  width: number;
  height: number;
}) {
  const svgRef = useRef<SVGSVGElement>(null);
  const rotationRef = useRef(0);
  const worldDataRef = useRef<any>(null);

  useEffect(() => {
    if (!svgRef.current) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    const projection = d3
      .geoOrthographic()
      .scale(Math.min(width, height) / 2.3)
      .translate([width / 2, height / 2])
      .clipAngle(90);

    const path = d3.geoPath().projection(projection);

    // Background glow
    const defs = svg.append("defs");
    const radialGrad = defs.append("radialGradient").attr("id", "globe-glow");
    radialGrad
      .append("stop")
      .attr("offset", "0%")
      .attr("stop-color", "#0099ff")
      .attr("stop-opacity", 0.15);
    radialGrad
      .append("stop")
      .attr("offset", "100%")
      .attr("stop-color", "transparent")
      .attr("stop-opacity", 0);

    // Globe background circle
    svg
      .append("circle")
      .attr("cx", width / 2)
      .attr("cy", height / 2)
      .attr("r", Math.min(width, height) / 2.3 + 20)
      .attr("fill", "url(#globe-glow)");

    svg
      .append("circle")
      .attr("cx", width / 2)
      .attr("cy", height / 2)
      .attr("r", Math.min(width, height) / 2.3)
      .attr("fill", "#0a1628")
      .attr("stroke", "#0099ff")
      .attr("stroke-width", 0.5)
      .attr("stroke-opacity", 0.3);

    const g = svg.append("g");

    // Load world data
    fetch("https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json")
      .then(res => res.json())
      .then(worldData => {
        worldDataRef.current = worldData;
        const countries = feature(
          worldData,
          worldData.objects.countries
        ) as any;

        // Draw countries
        g.selectAll("path.country")
          .data(countries.features)
          .enter()
          .append("path")
          .attr("class", "country")
          .attr("d", path as any)
          .attr("fill", "#1a2d4a")
          .attr("stroke", "#2a4a6a")
          .attr("stroke-width", 0.5);

        // Draw attack lines
        data.attackSources.forEach((source, i) => {
          data.targetNodes.forEach((target, j) => {
            const colorIdx = (i + j) % ATTACK_COLORS.length;
            const sourceCoord = projection([source.lon, source.lat]);
            const targetCoord = projection([target.lon, target.lat]);

            if (sourceCoord && targetCoord) {
              const midX = (sourceCoord[0] + targetCoord[0]) / 2;
              const midY = Math.min(sourceCoord[1], targetCoord[1]) - 30;

              const lineGen = d3.line().curve(d3.curveBasis);
              const pathData = lineGen([
                [sourceCoord[0], sourceCoord[1]],
                [midX, midY],
                [targetCoord[0], targetCoord[1]],
              ]);

              if (pathData) {
                const attackLine = g
                  .append("path")
                  .attr("d", pathData)
                  .attr("fill", "none")
                  .attr("stroke", ATTACK_COLORS[colorIdx])
                  .attr("stroke-width", 1.5)
                  .attr("stroke-opacity", 0.6)
                  .attr("stroke-dasharray", "8,4");

                // Animate dash
                const totalLen =
                  (attackLine.node() as SVGPathElement)?.getTotalLength?.() ||
                  100;
                attackLine
                  .attr("stroke-dasharray", `${totalLen / 4},${totalLen / 8}`)
                  .attr("stroke-dashoffset", 0);
              }
            }
          });
        });

        // Draw source points (red pulsing)
        data.attackSources.forEach((source, i) => {
          const coord = projection([source.lon, source.lat]);
          if (coord) {
            // Outer pulse
            g.append("circle")
              .attr("cx", coord[0])
              .attr("cy", coord[1])
              .attr("r", 5)
              .attr("fill", ATTACK_COLORS[i % ATTACK_COLORS.length])
              .attr("fill-opacity", 0.3);

            // Inner dot
            g.append("circle")
              .attr("cx", coord[0])
              .attr("cy", coord[1])
              .attr("r", 3)
              .attr("fill", ATTACK_COLORS[i % ATTACK_COLORS.length])
              .attr("fill-opacity", 0.9);
          }
        });

        // Draw target points (green pulsing)
        data.targetNodes.forEach(target => {
          const coord = projection([target.lon, target.lat]);
          if (coord) {
            g.append("circle")
              .attr("cx", coord[0])
              .attr("cy", coord[1])
              .attr("r", 6)
              .attr("fill", "#00ff00")
              .attr("fill-opacity", 0.3);

            g.append("circle")
              .attr("cx", coord[0])
              .attr("cy", coord[1])
              .attr("r", 3.5)
              .attr("fill", "#00ff00")
              .attr("fill-opacity", 0.9);
          }
        });

        // Rotation animation
        const interval = setInterval(() => {
          rotationRef.current += 0.3;
          projection.rotate([rotationRef.current, -15, 0]);

          g.selectAll("path.country").attr("d", path as any);

          // Update attack lines and points
          g.selectAll("circle").remove();
          g.selectAll("path:not(.country)").remove();

          // Redraw attack lines
          data.attackSources.forEach((source, i) => {
            data.targetNodes.forEach((target, j) => {
              const colorIdx = (i + j) % ATTACK_COLORS.length;
              const sourceCoord = projection([source.lon, source.lat]);
              const targetCoord = projection([target.lon, target.lat]);

              if (sourceCoord && targetCoord) {
                const midX = (sourceCoord[0] + targetCoord[0]) / 2;
                const midY = Math.min(sourceCoord[1], targetCoord[1]) - 30;

                const lineGen = d3.line().curve(d3.curveBasis);
                const pathData = lineGen([
                  [sourceCoord[0], sourceCoord[1]],
                  [midX, midY],
                  [targetCoord[0], targetCoord[1]],
                ]);

                if (pathData) {
                  g.append("path")
                    .attr("d", pathData)
                    .attr("fill", "none")
                    .attr("stroke", ATTACK_COLORS[colorIdx])
                    .attr("stroke-width", 1.5)
                    .attr("stroke-opacity", 0.4)
                    .attr("stroke-dasharray", "8,4");
                }
              }
            });
          });

          // Redraw source points
          data.attackSources.forEach((source, i) => {
            const coord = projection([source.lon, source.lat]);
            if (coord) {
              const pulseR = 5 + Math.sin(Date.now() / 500 + i) * 4;
              g.append("circle")
                .attr("cx", coord[0])
                .attr("cy", coord[1])
                .attr("r", pulseR)
                .attr("fill", ATTACK_COLORS[i % ATTACK_COLORS.length])
                .attr(
                  "fill-opacity",
                  0.2 + Math.sin(Date.now() / 500 + i) * 0.15
                );
              g.append("circle")
                .attr("cx", coord[0])
                .attr("cy", coord[1])
                .attr("r", 3)
                .attr("fill", ATTACK_COLORS[i % ATTACK_COLORS.length])
                .attr("fill-opacity", 0.9);
            }
          });

          // Redraw target points
          data.targetNodes.forEach((target, j) => {
            const coord = projection([target.lon, target.lat]);
            if (coord) {
              const pulseR = 6 + Math.sin(Date.now() / 600 + j) * 5;
              g.append("circle")
                .attr("cx", coord[0])
                .attr("cy", coord[1])
                .attr("r", pulseR)
                .attr("fill", "#00ff00")
                .attr(
                  "fill-opacity",
                  0.15 + Math.sin(Date.now() / 600 + j) * 0.1
                );
              g.append("circle")
                .attr("cx", coord[0])
                .attr("cy", coord[1])
                .attr("r", 3.5)
                .attr("fill", "#00ff00")
                .attr("fill-opacity", 0.9);
            }
          });
        }, 80);

        return () => clearInterval(interval);
      })
      .catch(err => console.error("Failed to load world data:", err));
  }, [data, width, height]);

  return <svg ref={svgRef} width={width} height={height} />;
}

// ===== Stats Panel =====
function StatsPanel({
  data,
  selectedTimeline,
}: {
  data: VisualizationData;
  selectedTimeline: number;
}) {
  const [hackersCount, setHackersCount] = useState(0);
  const [nodesCount, setNodesCount] = useState(0);

  // Animate counters
  useEffect(() => {
    const targetHackers = Math.round(
      data.totalHackers * (selectedTimeline / 1440)
    );
    const targetNodes = Math.round(data.totalNodes * (selectedTimeline / 1440));
    const finalHackers = Math.max(targetHackers, 50);
    const finalNodes = Math.max(targetNodes, 20);

    let frame = 0;
    const totalFrames = 40;
    const interval = setInterval(() => {
      frame++;
      setHackersCount(Math.round((frame / totalFrames) * finalHackers));
      setNodesCount(Math.round((frame / totalFrames) * finalNodes));
      if (frame >= totalFrames) clearInterval(interval);
    }, 30);
    return () => clearInterval(interval);
  }, [data, selectedTimeline]);

  const topSources = useMemo(
    () =>
      [...data.attackSources]
        .sort((a, b) => b.count - a.count)
        .slice(0, 5)
        .map(s => ({
          ...s,
          count: Math.round(s.count * (selectedTimeline / 1440)) || s.count,
        })),
    [data, selectedTimeline]
  );

  const topTargets = useMemo(
    () =>
      [...data.targetNodes]
        .sort((a, b) => b.count - a.count)
        .slice(0, 3)
        .map(t => ({
          ...t,
          count: Math.round(t.count * (selectedTimeline / 1440)) || t.count,
        })),
    [data, selectedTimeline]
  );

  const maxSourceCount = topSources[0]?.count || 1;
  const maxTargetCount = topTargets[0]?.count || 1;

  return (
    <div className="flex flex-col gap-4 h-full">
      {/* Hackers Online */}
      <div className="rounded-xl p-4 bg-red-500/10 border border-red-400/30">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-xs font-bold tracking-wider text-red-400 uppercase">
            Hackers Online
          </span>
          <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
        </div>
        <div className="text-3xl font-bold text-red-400 font-mono">
          {hackersCount.toLocaleString()}
        </div>
        <div className="text-xs text-gray-500 mt-1">Active threats</div>
      </div>

      {/* Nodes Attacked */}
      <div className="rounded-xl p-4 bg-blue-500/10 border border-blue-400/30">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-xs font-bold tracking-wider text-blue-400 uppercase">
            Nodes Attacked
          </span>
          <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
        </div>
        <div className="text-3xl font-bold text-blue-400 font-mono">
          {nodesCount.toLocaleString()}
        </div>
        <div className="text-xs text-gray-500 mt-1">Compromised systems</div>
      </div>

      {/* Top Attack Sources */}
      <div className="rounded-xl p-4 bg-cyan-500/5 border border-cyan-300/20">
        <div className="text-xs font-bold tracking-wider text-gray-400 uppercase mb-3">
          Top Attack Sources
        </div>
        <div className="space-y-2">
          {topSources.map((source, i) => (
            <div key={source.name} className="flex items-center gap-2">
              <span className="text-xs text-gray-400 w-4">{i + 1}.</span>
              <span className="text-xs text-gray-300 w-24 truncate">
                {source.name}
              </span>
              <progress
                className="flex-1 h-2 rounded-full overflow-hidden [&::-webkit-progress-bar]:bg-white/5 [&::-webkit-progress-value]:bg-gradient-to-r [&::-webkit-progress-value]:from-red-500 [&::-webkit-progress-value]:to-orange-500 [&::-moz-progress-bar]:bg-red-500"
                max={maxSourceCount}
                value={source.count}
              />
              <span className="text-xs font-mono text-gray-400 w-8 text-right">
                {source.count}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Top Targeted Institutions */}
      <div className="rounded-xl p-4 bg-cyan-500/5 border border-cyan-300/20">
        <div className="text-xs font-bold tracking-wider text-gray-400 uppercase mb-3">
          Top Targeted Institutions
        </div>
        <div className="space-y-2">
          {topTargets.map((target, i) => (
            <div key={target.name} className="flex items-center gap-2">
              <span className="text-xs text-gray-400 w-4">{i + 1}.</span>
              <span className="text-xs text-gray-300 w-28 truncate">
                {target.name}
              </span>
              <progress
                className="flex-1 h-2 rounded-full overflow-hidden [&::-webkit-progress-bar]:bg-white/5 [&::-webkit-progress-value]:bg-gradient-to-r [&::-webkit-progress-value]:from-blue-500 [&::-webkit-progress-value]:to-green-500 [&::-moz-progress-bar]:bg-blue-500"
                max={maxTargetCount}
                value={target.count}
              />
              <span className="text-xs font-mono text-gray-400 w-8 text-right">
                {target.count}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ===== Main CyberMap Component =====
export default function CyberMap({ visualizationData }: CyberMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 600, height: 450 });
  const [selectedTimeline, setSelectedTimeline] = useState(60);

  const data = visualizationData || DEFAULT_DATA;

  useEffect(() => {
    const updateDimensions = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        const w = rect.width;
        setDimensions({
          width: Math.max(w * 0.65, 300),
          height: Math.max(w * 0.45, 300),
        });
      }
    };

    updateDimensions();
    window.addEventListener("resize", updateDimensions);
    return () => window.removeEventListener("resize", updateDimensions);
  }, []);

  return (
    <div
      ref={containerRef}
      className="w-full rounded-2xl overflow-hidden bg-gradient-to-br from-[#060d1a] via-[#0a1628] to-[#0d1b30] border border-cyan-300/20 shadow-[0_0_40px_rgba(0,245,255,0.05),inset_0_0_60px_rgba(0,0,0,0.3)]"
    >
      {/* Header */}
      <div className="px-6 pt-5 pb-2 flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <span className="text-[#00F5FF]">⚡</span> Live Cyber Attack Map
          </h3>
          <p className="text-xs text-gray-500 mt-0.5">
            Real-time global threat visualization
          </p>
        </div>
        {/* Timeline selector */}
        <div className="flex gap-1.5">
          {TIMELINE_OPTIONS.map(opt => (
            <button
              key={opt.value}
              onClick={() => setSelectedTimeline(opt.value)}
              className={`px-3 py-1.5 text-xs rounded-lg font-medium transition-all border ${
                selectedTimeline === opt.value
                  ? "bg-violet-600 border-violet-600 text-white"
                  : "bg-white/5 border-white/10 text-gray-400"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main content: Globe + Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 px-6 pb-4">
        {/* Globe */}
        <div className="lg:col-span-2 flex items-center justify-center overflow-hidden">
          <Globe
            data={data}
            width={dimensions.width}
            height={dimensions.height}
          />
        </div>

        {/* Stats Panel */}
        <div className="lg:col-span-1">
          <StatsPanel data={data} selectedTimeline={selectedTimeline} />
        </div>
      </div>

      {/* Legend */}
      <div className="px-6 pb-4 flex items-center justify-center gap-8 text-xs text-gray-500">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-red-500" />
          <span>Attack Sources</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-green-500" />
          <span>Target Nodes</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-8 h-0.5 bg-gradient-to-r from-red-500 to-blue-500" />
          <span>Attack Vectors</span>
        </div>
      </div>
    </div>
  );
}
