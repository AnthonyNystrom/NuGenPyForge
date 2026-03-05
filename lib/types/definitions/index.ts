// Index file that merges all widget definitions
import { WidgetDefinition, Framework } from "../widget";
import { commonProperties } from "./common";
import { basicWidgets } from "./basic";
import { displayWidgets } from "./display";
import { containerWidgets } from "./containers";
import { specializedWidgets } from "./specialized";
import { togaBasicWidgets } from "./toga-basic";
import { togaDisplayWidgets } from "./toga-display";
import { togaContainerWidgets } from "./toga-containers";
import { togaSpecializedWidgets } from "./toga-specialized";
import { wxPythonBasicWidgets } from "./wxpython-basic";
import { wxPythonDisplayWidgets } from "./wxpython-display";
import { wxPythonContainerWidgets } from "./wxpython-containers";
import { wxPythonSpecializedWidgets } from "./wxpython-specialized";
import { tkinterBasicWidgets } from "./tkinter-basic";
import { tkinterDisplayWidgets } from "./tkinter-display";
import { tkinterContainerWidgets } from "./tkinter-containers";
import { tkinterSpecializedWidgets } from "./tkinter-specialized";
import { customtkinterBasicWidgets } from "./customtkinter-basic";
import { customtkinterDisplayWidgets } from "./customtkinter-display";
import { customtkinterContainerWidgets } from "./customtkinter-containers";
import { customtkinterSpecializedWidgets } from "./customtkinter-specialized";
import { pyqtBasicWidgets } from "./pyqt-basic";
import { pyqtDisplayWidgets } from "./pyqt-display";
import { pyqtContainerWidgets } from "./pyqt-containers";
import { pyqtSpecializedWidgets } from "./pyqt-specialized";
import { kivyBasicWidgets } from "./kivy-basic";
import { kivyDisplayWidgets } from "./kivy-display";
import { kivyContainerWidgets } from "./kivy-containers";
import { kivySpecializedWidgets } from "./kivy-specialized";

// Export common properties
export { commonProperties };

// Default widget definitions (for backward compatibility - uses generic definitions)
export const widgetDefinitions: Record<string, WidgetDefinition> = {
	...basicWidgets,
	...displayWidgets,
	...containerWidgets,
	...specializedWidgets,
};

// Framework-specific widget definitions
export function getWidgetDefinitions(framework: Framework): Record<string, WidgetDefinition> {
	switch (framework) {
		case "toga":
			return {
				...togaBasicWidgets,
				...togaDisplayWidgets,
				...togaContainerWidgets,
				...togaSpecializedWidgets,
			};

		case "wxpython":
			return {
				...wxPythonBasicWidgets,
				...wxPythonDisplayWidgets,
				...wxPythonContainerWidgets,
				...wxPythonSpecializedWidgets,
			};

		case "tkinter":
			return {
				...tkinterBasicWidgets,
				...tkinterDisplayWidgets,
				...tkinterContainerWidgets,
				...tkinterSpecializedWidgets,
			};

		case "customtkinter":
			return {
				...customtkinterBasicWidgets,
				...customtkinterDisplayWidgets,
				...customtkinterContainerWidgets,
				...customtkinterSpecializedWidgets,
			};

		case "pyqt":
			return {
				...pyqtBasicWidgets,
				...pyqtDisplayWidgets,
				...pyqtContainerWidgets,
				...pyqtSpecializedWidgets,
			};

		case "kivy":
			return {
				...kivyBasicWidgets,
				...kivyDisplayWidgets,
				...kivyContainerWidgets,
				...kivySpecializedWidgets,
			};

		default:
			return {
				...basicWidgets,
				...displayWidgets,
				...containerWidgets,
				...specializedWidgets,
			};
	}
}
