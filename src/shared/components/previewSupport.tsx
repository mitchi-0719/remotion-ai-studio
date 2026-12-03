import type { ComponentType, PropsWithChildren } from "react";
import { AbsoluteFill } from "remotion";
import { z } from "zod";
import { Background } from "./Background";

export function Centered({ children }: PropsWithChildren) {
  return (
    <AbsoluteFill
      style={{ justifyContent: "center", alignItems: "center", padding: 160 }}
    >
      {children}
    </AbsoluteFill>
  );
}

export function preview<Props extends object>(Component: ComponentType<Props>) {
  return function ComponentPreview(props: Props) {
    return (
      <Background>
        <AbsoluteFill
          style={{
            justifyContent: "center",
            alignItems: "center",
            padding: "0 8%",
          }}
        >
          <div style={{ width: "100%", maxWidth: 1120 }}>
            <Component {...props} />
          </div>
        </AbsoluteFill>
      </Background>
    );
  };
}

export const playbackSchema = z.object({
  enabled: z.boolean(),
  volume: z.number().min(0).max(1),
});
