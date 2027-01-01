// Web entry point: mount the React Native host through react-native-web.
import { AppRegistry } from "react-native-web";
import HostApp from "./HostApp";

const rootTag = document.getElementById("root");
if (!rootTag) throw new Error("missing #root element");

AppRegistry.registerComponent("shogigod", () => HostApp);
AppRegistry.runApplication("shogigod", { rootTag });
