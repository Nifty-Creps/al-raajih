import { Feather as BaseFeather } from "@expo/vector-icons";
import type { ComponentProps } from "react";
import { useLang } from "@/lib/i18n";

type Props = ComponentProps<typeof BaseFeather>;
const MIRROR: Record<string, string> = {
  "chevron-left": "chevron-right",
  "chevron-right": "chevron-left",
  "arrow-left": "arrow-right",
  "arrow-right": "arrow-left",
  "chevrons-left": "chevrons-right",
  "chevrons-right": "chevrons-left",
};

/** Feather icons that point the reading way: left and right arrows swap in Arabic. */
export function Feather(props: Props) {
  const { lang } = useLang();
  const name = lang === "ar" && props.name in MIRROR ? (MIRROR[props.name] as Props["name"]) : props.name;
  return <BaseFeather {...props} name={name} />;
}
Feather.glyphMap = BaseFeather.glyphMap;
