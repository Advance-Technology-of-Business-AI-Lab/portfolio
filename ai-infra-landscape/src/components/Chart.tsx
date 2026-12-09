import { useEffect, useRef } from "react";
import * as echarts from "echarts";
import { type Config, type Profile, type ChartType } from "../schemas/config";
import { chartOption } from "../charts/options";
import { diagramSVG } from "../diagrams/native";
export function Chart({
  config,
  profile,
  kind,
  dark,
  onSelect,
}: {
  config: Config;
  profile: Profile;
  kind: ChartType;
  dark: boolean;
  onSelect: (name: string) => void;
}) {
  const element = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const host = element.current!;
    if (kind === "architecture" || kind === "swimlane") {
      host.innerHTML = diagramSVG(
        config,
        profile,
        kind,
        1100,
        kind === "swimlane" ? 680 : 1100,
        dark,
      );
      const handler = (event: MouseEvent) => {
        const id = (event.target as Element).getAttribute("data-tech");
        if (id) onSelect(id);
      };
      host.addEventListener("click", handler);
      return () => {
        host.removeEventListener("click", handler);
        host.innerHTML = "";
      };
    }
    const chart = echarts.init(host, undefined, { renderer: "svg" });
    chart.setOption(chartOption(config, profile, kind, dark));
    chart.on("click", (event: any) => onSelect(event.data?.id || event.name));
    const observer = new ResizeObserver(() => chart.resize());
    observer.observe(host);
    return () => {
      observer.disconnect();
      chart.dispose();
    };
  }, [config, profile, kind, dark, onSelect]);
  return (
    <div
      ref={element}
      className={"chart chart-" + kind}
      role="img"
      aria-label={
        kind +
        " visualization. Select a named technology or use the technology index below."
      }
    />
  );
}
