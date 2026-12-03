import type { CSSProperties } from "react";
import { THEME } from "../theme";

export const panel: CSSProperties = {
  boxSizing: "border-box",
  width: "100%",
  maxWidth: 1120,
  padding: 42,
  border: `1px solid ${THEME.colors.border}`,
  borderRadius: THEME.radius.lg,
  backgroundColor: THEME.colors.bgSurface,
  color: THEME.colors.text,
  fontFamily: THEME.fonts.sans,
  overflowWrap: "anywhere",
};
