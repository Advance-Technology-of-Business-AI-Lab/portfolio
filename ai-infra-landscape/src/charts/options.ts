import type { EChartsOption } from "echarts";
import {
  type Config,
  type Profile,
  type ChartType,
  dimensionNames,
  statusLabels,
  statuses,
} from "../schemas/config";
import { visibleNodes, visibleLinks } from "../utils/visibility";
export const palette = [
  "#426aa7",
  "#438369",
  "#b28a32",
  "#b35e59",
  "#7465a1",
  "#478994",
  "#8c735b",
];
export const chartLabels: Record<ChartType, string> = {
  pie: "Domain distribution",
  donut: "AI infrastructure composition",
  radar: "Self-assessed dimensions",
  bar: "Domain weights",
  stacked: "Capability status",
  treemap: "Technology ecosystem",
  sunburst: "Classification hierarchy",
  heatmap: "Capability matrix",
  sankey: "Technology relationships",
  timeline: "Conceptual learning route",
  network: "Dependency network",
  architecture: "Infrastructure layers",
  swimlane: "CUDA / CANN backends",
};
export function chartOption(
  c: Config,
  p: Profile,
  kind: ChartType,
  dark = false,
): EChartsOption {
  const nodes = visibleNodes(c, p, kind),
    links = visibleLinks(c, p, kind);
  const cats = c.categories
    .map((x) => x.id)
    .filter((cat) => nodes.some((t) => t.category === cat));
  const weight = (t: (typeof nodes)[number]) =>
    p.weighting === "count" ? 1 : (p.weights[t.id] ?? t.weight);
  const groups = cats.map((name) => ({
    name,
    value: nodes
      .filter((t) => t.category === name)
      .reduce((s, t) => s + weight(t), 0),
  }));
  const ink = dark ? "#e3e8f1" : "#293448",
    muted = dark ? "#aab6c9" : "#596579";
  const base: EChartsOption = {
    backgroundColor: "transparent",
    color: [p.color, ...palette.slice(1)],
    textStyle: {
      fontFamily: "Times New Roman, serif",
      color: ink,
      fontSize: 14,
    },
    tooltip: { trigger: "item", confine: true, renderMode: "richText" },
    animation: false,
  };
  const tree = cats.map((name) => ({
    name,
    children: nodes
      .filter((t) => t.category === name)
      .map((t) => ({ id: t.id, name: t.name, value: weight(t) })),
  }));
  const grid = { left: 30, right: 35, top: 35, bottom: 35, containLabel: true };
  const axis = {
    axisLabel: { color: muted, fontSize: 13 },
    axisLine: { lineStyle: { color: muted } },
    splitLine: { lineStyle: { color: dark ? "#354153" : "#e4e8ef" } },
  };
  const noData = (message: string): EChartsOption => ({
    ...base,
    title: {
      text: message,
      left: "center",
      top: "center",
      textStyle: { color: muted, fontSize: 16, fontWeight: "normal" },
    },
  });
  if (!nodes.length)
    return noData("No visible technology nodes for this chart.");
  switch (kind) {
    case "pie":
    case "donut":
      return {
        ...base,
        legend: {
          type: "scroll",
          bottom: 5,
          textStyle: { color: ink, fontSize: 13 },
        },
        series: [
          {
            type: "pie",
            radius: kind === "pie" ? "64%" : ["40%", "67%"],
            center: ["50%", "44%"],
            avoidLabelOverlap: true,
            label: { color: ink, fontSize: 13, formatter: "{b}\n{c}" },
            data: groups,
          },
        ],
      };
    case "bar":
      return {
        ...base,
        grid,
        xAxis: { type: "value", ...axis },
        yAxis: {
          type: "category",
          data: cats,
          ...axis,
          axisLabel: { color: ink, width: 185, overflow: "truncate" },
        },
        series: [
          {
            type: "bar",
            data: groups.map((g) => g.value),
            label: { show: true, position: "right", color: ink },
          },
        ],
      };
    case "stacked":
      return {
        ...base,
        grid,
        legend: {
          data: statusLabels,
          textStyle: { color: ink },
          type: "scroll",
        },
        xAxis: { type: "value", ...axis },
        yAxis: {
          type: "category",
          data: cats,
          ...axis,
          axisLabel: { color: ink, width: 170, overflow: "truncate" },
        },
        series: statuses.map((s, i) => ({
          name: statusLabels[i],
          type: "bar",
          stack: "status",
          data: cats.map((cat) =>
            nodes
              .filter((t) => t.category === cat && t.status === s)
              .reduce((sum, t) => sum + weight(t), 0),
          ),
        })),
      };
    case "treemap":
      return {
        ...base,
        series: [
          {
            type: "treemap",
            roam: false,
            nodeClick: false,
            breadcrumb: { show: false },
            label: { color: "#fff", fontSize: 14 },
            upperLabel: { show: true, height: 25, color: "#fff" },
            itemStyle: {
              borderColor: dark ? "#141b26" : "#fff",
              borderWidth: 2,
              gapWidth: 2,
            },
            data: tree,
          },
        ],
      };
    case "sunburst":
      return {
        ...base,
        series: [
          {
            type: "sunburst",
            radius: ["8%", "91%"],
            nodeClick: false,
            label: { color: ink, fontSize: 12, rotate: "radial" },
            data: tree,
          },
        ],
      };
    case "radar": {
      const rated = nodes.filter(
        (t) =>
          t.dimensions && dimensionNames.some((d) => t.dimensions[d] !== null),
      );
      if (!rated.length)
        return noData("No self-assessment entered. Scores remain unassigned.");
      const values = dimensionNames.map((d) => {
        const entries = rated
          .map((t) => t.dimensions[d])
          .filter((v): v is number => v !== null);
        return entries.length
          ? entries.reduce((a, b) => a + b, 0) / entries.length
          : null;
      });
      const dimensions = dimensionNames.filter((_, i) => values[i] !== null);
      if (dimensions.length < 3)
        return noData("Enter at least three dimensions to draw a radar.");
      return {
        ...base,
        radar: {
          indicator: dimensions.map((name) => ({ name, max: 5 })),
          axisName: { color: ink },
          radius: "65%",
        },
        series: [
          {
            type: "radar",
            data: [
              {
                name: "Mean of explicitly entered scores (0–5)",
                value: values.filter((v): v is number => v !== null),
              },
            ],
            areaStyle: { opacity: 0.12 },
          },
        ],
      };
    }
    case "heatmap":
      return {
        ...base,
        grid: { ...grid, left: 110, bottom: 50 },
        xAxis: { type: "category", data: [...dimensionNames], ...axis },
        yAxis: {
          type: "category",
          data: nodes.map((t) => t.name),
          ...axis,
          axisLabel: { color: ink, fontSize: 12 },
        },
        visualMap: {
          min: 0,
          max: 5,
          orient: "horizontal",
          left: "center",
          bottom: 0,
          textStyle: { color: ink },
        },
        series: [
          {
            type: "heatmap",
            data: nodes.flatMap((t, y) =>
              dimensionNames.map((d, x) => ({
                id: t.id,
                name: t.name,
                value: [x, y, t.dimensions[d] ?? -1],
                itemStyle:
                  t.dimensions[d] === null
                    ? { color: dark ? "#263142" : "#edf0f5" }
                    : undefined,
              })),
            ),
            label: {
              show: nodes.length < 35,
              formatter: (v: any) =>
                v.value[2] === -1 ? "—" : String(v.value[2]),
              color: ink,
            },
          },
        ],
      };
    case "sankey": {
      // Sankey diagrams require a DAG. Keep cycle-capable links in the network view.
      const ordered = new Map(nodes.map((t, i) => [t.id, i]));
      const dag = links.filter(
        (l) => ordered.get(l.source)! < ordered.get(l.target)!,
      );
      const used = new Set(dag.flatMap((l) => [l.source, l.target]));
      if (!dag.length)
        return noData("No forward relationships in the visible selection.");
      return {
        ...base,
        series: [
          {
            type: "sankey",
            left: 20,
            right: 175,
            top: 25,
            bottom: 25,
            emphasis: { focus: "adjacency" },
            nodeAlign: "justify",
            label: { color: ink, fontSize: 13 },
            data: nodes
              .filter((t) => used.has(t.id))
              .map((t) => ({ name: t.id, label: { formatter: t.name } })),
            links: dag.map((l) => ({ ...l, value: 1 })),
            lineStyle: { color: "source", opacity: 0.25, curveness: 0.45 },
          },
        ],
      };
    }
    case "timeline":
      return {
        ...base,
        grid,
        xAxis: {
          type: "category",
          data: [
            "Foundations",
            "Cloud & media",
            "Models & gateway",
            "Agents & alignment",
            "Inference & collectives",
            "Heterogeneous compute",
            "Vertical intelligence",
          ],
          ...axis,
          axisLabel: { color: ink, rotate: 20 },
        },
        yAxis: {
          type: "category",
          data: cats,
          ...axis,
          axisLabel: { color: ink, width: 170, overflow: "truncate" },
        },
        series: [
          {
            type: "scatter",
            symbolSize: 18,
            data: nodes.map((t) => ({
              name: t.name,
              id: t.id,
              value: [t.stage, cats.indexOf(t.category)],
            })),
            label: { show: false },
          },
        ],
      };
    case "network":
      return {
        ...base,
        series: [
          {
            type: "graph",
            layout: "force",
            roam: true,
            force: { repulsion: 120, edgeLength: 75 },
            label: { show: true, color: ink, fontSize: 12 },
            data: nodes.map((t) => ({
              id: t.id,
              name: t.name,
              symbolSize: 16 + Math.min(weight(t), 20),
              itemStyle: {
                color: palette[cats.indexOf(t.category) % palette.length],
              },
            })),
            links,
            lineStyle: { color: muted, opacity: 0.45 },
            edgeSymbol: ["none", "arrow"],
          },
        ],
      };
    default:
      return noData("Layered diagram");
  }
}
