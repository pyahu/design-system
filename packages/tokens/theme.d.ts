export declare function createAccent(color: string): {
  "--py-action": string;
  "--py-on-action": "#ffffff" | "#000000";
  "--py-highlight": string;
  "--py-indicator": string;
};
export type Background = "gradient" | "neutral";
export declare function createTheme(
  color: string,
  background?: Background,
): ReturnType<typeof createAccent> &
  Record<
    | "--py-page"
    | "--py-panel"
    | "--py-page-image"
    | "--py-text"
    | "--py-muted"
    | "--py-line"
    | "--py-outline",
    string
  >;
