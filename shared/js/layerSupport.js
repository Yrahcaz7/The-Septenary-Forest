const layers = {};

function newDecimalZero() {
	return new Decimal(Decimal.dZero);
}

function newDecimalOne() {
	return new Decimal(Decimal.dOne);
}

function newDecimalInf() {
	return new Decimal(Decimal.dInf);
}

const defaultGlow = "#ff0000";

function layerShown(layer) {
	return tmp[layer].layerShown;
}

let LAYERS = Object.keys(layers);
let hotkeys = {};
let maxTreeRow = 0;

function updateHotkeys() {
	hotkeys = {};
	for (const layer in layers) {
		const hk = layers[layer].hotkeys;
		if (hk) {
			for (const id in hk) {
				hotkeys[hk[id].key] = hk[id];
				hotkeys[hk[id].key].layer = layer;
				hotkeys[hk[id].key].id = id;
				if (hk[id].unlocked === undefined) {
					hk[id].unlocked = true;
				}
			}
		}
	}
}

let ROW_LAYERS = {};
let TREE_LAYERS = {};
let OTHER_LAYERS = {};

function updateLayers() {
	LAYERS = Object.keys(layers);
	ROW_LAYERS = {};
	TREE_LAYERS = {};
	OTHER_LAYERS = {};
	for (const layer in layers) {
		setupLayer(layer);
	}
	for (const row in OTHER_LAYERS) {
		OTHER_LAYERS[row].sort((a, b) => a.position > b.position ? 1 : -1);
		for (const layer in OTHER_LAYERS[row]) {
			if (OTHER_LAYERS[row][layer].isAlias) {
				delete OTHER_LAYERS[row][layer].position;
			} else {
				OTHER_LAYERS[row][layer] = OTHER_LAYERS[row][layer].layer;
			}
		}
	}
	for (const row in TREE_LAYERS) {
		TREE_LAYERS[row].sort((a, b) => a.position > b.position ? 1 : -1);
		for (const layer in TREE_LAYERS[row]) {
			if (TREE_LAYERS[row][layer].isAlias) {
				delete TREE_LAYERS[row][layer].position;
			} else {
				TREE_LAYERS[row][layer] = TREE_LAYERS[row][layer].layer;
			}
		}
	}
	const treeLayers = [];
	for (let x = 0; x <= maxTreeRow; x++) {
		if (TREE_LAYERS[x]) treeLayers.push(TREE_LAYERS[x]);
	}
	TREE_LAYERS = treeLayers;
	updateHotkeys();
}

function setupLayer(layer) {
	layers[layer].layer = layer;
	setupFeature(layer, "upgrades", {
		defaults: { unlocked: true },
		hasGrid: true,
	});
	setupFeature(layer, "milestones", {
		defaults: { unlocked: true },
	});
	setupFeature(layer, "achievements", {
		defaults: { unlocked: true },
		hasGrid: true,
	});
	setupFeature(layer, "challenges", {
		defaults: {
			title: { getValue: obj => obj.name },
			unlocked: true,
			completionLimit: 1,
			marked: {
				condition: obj => obj.completionLimit instanceof Function || obj.completionLimit > 1,
				value: function() { return maxedChallenge(this.layer, this.id) },
			},
		},
		hasGrid: true,
	});
	setupFeature(layer, "buyables", {
		defaults: {
			unlocked: true,
			purchaseLimit: { getValue: newDecimalInf },
		},
		properties: {
			canBuy: function() { return canBuyBuyable(this.layer, this.id) },
		},
		hasLayer: true,
		hasGrid: true,
	});
	setupFeature(layer, "clickables", {
		defaults: { unlocked: true },
		hasLayer: true,
		hasGrid: true,
	});
	setupFeature(layer, "bars", {
		defaults: { unlocked: true },
	});
	setupFeature(layer, "infoboxes", {
		defaults: { unlocked: true },
	});
	if (layers[layer].grid) {
		layers[layer].grid.layer = layer;
		if (layers[layer].grid.getUnlocked === undefined) {
			layers[layer].grid.getUnlocked = true;
		}
		if (layers[layer].grid.getCanClick === undefined) {
			layers[layer].grid.getCanClick = true;
		}
	}
	if (layers[layer].startData) {
		const data = layers[layer].startData();
		if (data.points !== undefined) {
			if (data.best !== undefined && data.showBest === undefined) layers[layer].showBest = true;
			if (data.total !== undefined && data.showTotal === undefined) layers[layer].showTotal = true;
		}
	}
	if (!layers[layer].componentStyles) layers[layer].componentStyles = {};
	if (layers[layer].symbol === undefined) layers[layer].symbol = layer.at(0).toUpperCase() + layer.slice(1);
	if (layers[layer].unlockOrder === undefined) layers[layer].unlockOrder = [];
	if (layers[layer].gainMult === undefined) layers[layer].gainMult = newDecimalOne();
	if (layers[layer].gainExp === undefined) layers[layer].gainExp = newDecimalOne();
	if (layers[layer].directMult === undefined) layers[layer].directMult = newDecimalOne();
	if (layers[layer].type === undefined) layers[layer].type = "none";
	if (layers[layer].base === undefined || layers[layer].base <= 1) layers[layer].base = 2;
	if (layers[layer].softcap === undefined) {
		if (layers[layer].type == "normal") layers[layer].softcap = new Decimal("e1e7");
		else layers[layer].softcap = newDecimalInf();
	}
	if (layers[layer].softcapPower === undefined) layers[layer].softcapPower = new Decimal(0.5);
	if (layers[layer].displayRow === undefined) layers[layer].displayRow = layers[layer].row;
	if (layers[layer].name === undefined) layers[layer].name = layer;
	if (layers[layer].layerShown === undefined) layers[layer].layerShown = true;
	if (layers[layer].glowColor === undefined) layers[layer].glowColor = defaultGlow;
	const row = layers[layer].row;
	const displayRow = layers[layer].displayRow;
	if (!ROW_LAYERS[row]) ROW_LAYERS[row] = {};
	ROW_LAYERS[row][layer] = layer;
	const pos = layers[layer].position ?? layer;
	if (!isNaN(displayRow) && displayRow >= 0) {
		if (!TREE_LAYERS[displayRow]) TREE_LAYERS[displayRow] = [];
		TREE_LAYERS[displayRow].push({layer: layer, position: pos});
		maxTreeRow = Math.max(maxTreeRow, displayRow);
	} else {
		if (!OTHER_LAYERS[displayRow]) OTHER_LAYERS[displayRow] = [];
		OTHER_LAYERS[displayRow].push({layer: layer, position: pos});
	}
	// setup alias
	if (isPlainObject(layers[layer].alias)) {
		const alias = layers[layer].alias;
		alias.layer = layer;
		if (alias.symbol === undefined) {
			alias.symbol = layers[layer].symbol;
		}
		if (alias.row === undefined) {
			alias.row = row;
		}
		if (alias.displayRow === undefined) {
			alias.displayRow = alias.row;
		}
		if (alias.position === undefined && layers[layer].position !== undefined) {
			alias.position = layers[layer].position;
		}
		if (alias.nodeStyle === undefined && layers[layer].nodeStyle !== undefined) {
			alias.nodeStyle = layers[layer].nodeStyle;
		}
		const aliasRow = alias.row;
		const aliasDisplayRow = alias.displayRow;
		if (!ROW_LAYERS[aliasRow]) ROW_LAYERS[aliasRow] = {};
		ROW_LAYERS[aliasRow][layer] = layer;
		const aliasPos = alias.position ?? layer;
		if (!isNaN(aliasDisplayRow) && aliasDisplayRow >= 0) {
			if (!TREE_LAYERS[aliasDisplayRow]) TREE_LAYERS[aliasDisplayRow] = [];
			TREE_LAYERS[aliasDisplayRow].push({ layer: layer, position: aliasPos, isAlias: true });
			maxTreeRow = Math.max(maxTreeRow, aliasDisplayRow);
		} else {
			if (!OTHER_LAYERS[aliasDisplayRow]) OTHER_LAYERS[aliasDisplayRow] = [];
			OTHER_LAYERS[aliasDisplayRow].push({ layer: layer, position: aliasPos, isAlias: true });
		}
	}
}

/**
 * Sets up a Big Feature.
 * @param {string} layer - A layer ID.
 * @param {string} featureName - The name of the Big Feature to set up.
 * @param {{defaults?: Object, properties?: Object, hasLayer?: boolean, hasGrid?: boolean}} options
 * An object containing any of the following options:
 * - `defaults`: For each key-value pair in this object, if the key is not present on an item in the feature, it is set to the value.
 *   A value can optionally be a special object instead of a raw value.
 *   These objects can have a `value` property for the raw value, or a `getValue` method that returns the raw value.
 *   The object can also have a `condition` method that makes the default only apply when it is true.
 * - `properties`: For each key-value pair in this object, the key is set to the value on each item in the feature.
 * - `hasLayer`: If this is true, the main feature object will get a `layer` property.
 * - `hasGrid`: If this is true, the main feature object will get `rows` and `cols` properties.
 */
function setupFeature(layer, featureName, options = {}) {
	const feature = layers[layer][featureName];
	if (!feature) {
		return;
	}
	if (options.hasLayer) {
		feature.layer = layer;
	}
	if (options.hasGrid) {
		setRowCol(feature);
	}
	for (const thing in feature) {
		if (!isPlainObject(feature[thing])) continue;
		feature[thing].id = thing;
		feature[thing].layer = layer;
		if (options.defaults) {
			for (const prop in options.defaults) {
				if (feature[thing][prop] !== undefined) {
					continue;
				}
				if (options.defaults[prop]?.condition instanceof Function && !options.defaults[prop].condition(feature[thing])) {
					continue;
				}
				if (options.defaults[prop]?.getValue instanceof Function) {
					feature[thing][prop] = options.defaults[prop].getValue();
				} else if (options.defaults[prop]?.value !== undefined) {
					feature[thing][prop] = options.defaults[prop].value;
				} else {
					feature[thing][prop] = options.defaults[prop];
				}
			}
		}
		if (options.properties) {
			for (const prop in options.properties) {
				feature[thing][prop] = options.properties[prop];
			}
		}
	}
}

// Call this to add layers from a different file!
function addLayer(layerName, layerData, tabLayers = null) {
	layers[layerName] = layerData;
	layers[layerName].isLayer = true;
	if (tabLayers !== null) {
		const format = {};
		for (const id in tabLayers) {
			const layer = tabLayers[id];
			format[layers[layer].name ?? layer] = {
				embedLayer: layer,
				buttonStyle() {
					if (!tmp[this.embedLayer].nodeStyle) {
						return { "border-color": tmp[this.embedLayer].color };
					}
					const style = tmp[this.embedLayer].nodeStyle;
					if (style["border-color"] === undefined) {
						style["border-color"] = tmp[this.embedLayer].color;
					}
					return style;
				},
				unlocked() { return tmp[this.embedLayer].layerShown },
			};
		}
		layers[layerName].tabFormat = format;
	}
}

// Does the same thing, but for non-layer nodes
function addNode(layerName, layerData) {
	layers[layerName] = layerData;
	layers[layerName].isLayer = false;
}

// If data is a function, return the result of calling it. Otherwise, return the data.
function readData(data, ...args) {
	if (data instanceof Function) return data(...args);
	return data;
}

function setRowCol(upgrades) {
	if (upgrades.rows && upgrades.cols) return;
	let maxRow = 0;
	let maxCol = 0;
	for (const up in upgrades) {
		if (!isNaN(up)) {
			if (Math.floor(up / 10) > maxRow) maxRow = Math.floor(up / 10);
			if (up % 10 > maxCol) maxCol = up % 10;
		}
	}
	upgrades.rows = maxRow;
	upgrades.cols = maxCol;
}

function someLayerUnlocked(row) {
	for (const layer in ROW_LAYERS[row]) {
		if (player[layer].unlocked) {
			return true;
		}
	}
	return false;
}

// This isn't worth making a .ts file over
const UP = 0;
const DOWN = 1;
const LEFT = 2;
const RIGHT = 3;

addLayer("info-tab", {
	tabFormat: ["info-tab"],
	row: "otherside",
});

addLayer("options-tab", {
	tabFormat: ["options-tab", "blank"],
	row: "otherside",
});

addLayer("changelog-tab", {
	tabFormat() { return [["raw-html", run(modInfo.changelog, modInfo)]] },
	row: "otherside",
});
