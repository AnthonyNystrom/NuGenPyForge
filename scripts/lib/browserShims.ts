/** Just enough of a browser for the project code to run in Node. Import before anything from lib/. */
import "fake-indexeddb/auto";

const define = (name: string, value: unknown) =>
	Object.defineProperty(globalThis, name, { value, configurable: true, writable: true });

/** Like the real thing, stored keys are the object's own enumerable properties. */
class FakeStorage {
	[key: string]: unknown;
	getItem(key: string) {
		return Object.hasOwn(this, key) ? (this[key] as string) : null;
	}
	setItem(key: string, value: string) {
		this[key] = String(value);
	}
	removeItem(key: string) {
		delete this[key];
	}
}

/** Everything the page has "downloaded", newest last. */
export const downloads: { name: string; blob: Blob }[] = [];
let lastBlob: Blob;

define("localStorage", new FakeStorage());
define("window", globalThis);
define("addEventListener", () => {});
define("removeEventListener", () => {});
define("document", {
	visibilityState: "visible",
	addEventListener() {},
	removeEventListener() {},
	createElement: () => ({
		download: "",
		click() {
			downloads.push({ name: this.download, blob: lastBlob });
		},
	}),
});
URL.createObjectURL = (blob) => {
	lastBlob = blob as Blob;
	return "blob:test";
};
URL.revokeObjectURL = () => {};
