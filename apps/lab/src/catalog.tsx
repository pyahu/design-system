import { lazy } from "react";
import { hasExample, Examples } from "./examples";
const Components = lazy(() => import("./components"));
export default function Catalog({ route }: { route: string }) {
  return hasExample(route) ? <Examples route={route} /> : <Components />;
}
