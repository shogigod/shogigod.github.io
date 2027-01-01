// Web entry point: mount the React Native host through react-native-web.
import { AppRegistry } from "react-native-web";
import HostApp from "./HostApp";

// Old global-position permalinks belong to shogidb now.
const params = new URLSearchParams(window.location.search);
if (["kifu", "sfen", "moves", "kif"].some((key) => params.has(key))) {
  window.location.replace(`https://shogidb.github.io/${window.location.search}`);
} else {
  const rootTag = document.getElementById("root");
  if (!rootTag) throw new Error("missing #root element");

  AppRegistry.registerComponent("shogigod", () => HostApp);
  AppRegistry.runApplication("shogigod", { rootTag });
}
