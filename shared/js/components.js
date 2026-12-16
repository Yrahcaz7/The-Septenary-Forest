let app;

/**
 * Removes newlines and tabs from a string to allow formatting templates.
 * @param {string} str
 */
function template(str) {
	return str.replace(/[\n\t]/g, "");
}

function getCurrentlyText() {
	if (typeof currentlyText === "function") return currentlyText();
	if (typeof currentlyText === "string") return currentlyText;
	return "Currently: ";
}

function loadVue(mainPage = false) {
	app = Vue.createApp({
		data() { return {player, tmp, modInfo, VERSION, formatTime, hardReset, keepGoing, readData, layoutInfo, resizeCanvas, showTab, getPrevTab, goBack, OTHER_LAYERS, activePopups, particles, LAYERS} },
		computed: {
			gameEnded() { return tmp.gameEnded && !player.keepGoing },
		},
		template: template(/*html*/`<div id="app">
			<!-- canvas -->
			<canvas id="treeCanvas" class="canvas" v-if="!gameEnded"></canvas>
			<div class="main-vl" v-if="player.navTab !== 'none' && tmp.other.splitScreen && player.tab !== 'none' && !gameEnded"></div>
			<!-- loading screen -->
			<div v-if="false" class="fullWidth" style="display: flex; flex-direction: column; justify-content: center; background-color: #0f0f0f; z-index: 999999999999999">
				<div>
					<h1>Loading...</h1>
					<br>
					<h2>If this takes too long it means there was a serious error!</h2>
				</div>
			</div>
			<!-- game end screen -->
			<div v-if="gameEnded" class="fullWidth">
				<br>
				<h2>{{ modInfo.name }} {{ VERSION.withoutName }}</h2>
				<br><br>
				<h3 v-html="modInfo.winText"></h3>
				<br><br>
				<div v-if="!player.timePlayedReset">It took you {{ formatTime(player.timePlayed) }} to beat the game.</div>
				<br>
				<button class="longUpg can" style="margin-right: 18px" @click="hardReset(true)">Play Again</button>
				<button class="longUpg can" @click="keepGoing()">Keep Going</button>
				<br><br>
				<span v-if="modInfo.discordLink">
					<a :href="modInfo.discordLink" target="_blank">{{ modInfo.discordName }}</a>
					<br>
				</span>
				<a href="https://discord.gg/F3xveHV" target="_blank" :style="modInfo.discordLink ? {'font-size': '16px'} : {}">The Modding Tree Discord</a>
				<br><br>
				<a href="https://discord.gg/wwQfgPa" target="_blank" style="font-size: 16px">Main Prestige Tree server</a>
				<br><br>
			</div>
			<!-- miscellaneous buttons -->
			<div id="treeOverlay" v-if="
				!gameEnded
				&& (player.tab === 'none' || tmp.other.splitScreen || !readData(layoutInfo.showTree))
			" class="treeOverlay" :class="{
				fullWidth: player.tab === 'none' || player.navTab === 'none',
				col: player.tab !== 'none' && player.navTab !== 'none',
				left: player.tab !== 'none' && player.navTab !== 'none',
			}" :style="(!readData(layoutInfo.showTree) && player.tab === 'info-tab') ? {'margin-top': '50px'} : {}" @scroll.passive="resizeCanvas()">
				<div id="version" class="overlayThing" style="margin-right: 13px" @click="showTab('changelog-tab')">
					{{ VERSION.withoutName }}
				</div>
				<button v-if="getPrevTab(player.navTab !== 'none' ? player.navTab : player.tab) !== 'none'" class="big back overlayThing" @click="goBack(player.navTab !== 'none' ? player.navTab : player.tab)">
					&#8592;
				</button>
				<img id="optionWheel" class="overlayThing" v-if="player.tab !== 'options-tab'" src="${mainPage ? "" : "../"}shared/images/options_wheel.png" @click="showTab('options-tab')">
				<div id="info" v-if="player.tab !== 'info-tab'" class="overlayThing" @click="showTab('info-tab')">i</div>
				<div id="discord" class="overlayThing" style="z-index: 30001">
					<img src="${mainPage ? "" : "../"}shared/images/discord.png">
					<ul id="discordLinks">
						<li v-if="modInfo.discordLink">
							<a :href="modInfo.discordLink" target="_blank">{{ modInfo.discordName }}</a>
							<br>
						</li>
						<li>
							<a href="https://discord.gg/F3xveHV" target="_blank" :style="modInfo.discordLink ? {'font-size': '16px'} : {}">The Modding Tree Discord</a>
							<br>
						</li>
						<li>
							<a href="https://discord.gg/wwQfgPa" target="_blank" style="font-size: 16px">Main Prestige Tree server</a>
						</li>
					</ul>
				</div>
				<overlay-head v-if="!gameEnded"></overlay-head>
				<div class="upgCol sideLayers">
					<tree-node v-for="node in OTHER_LAYERS.side" :node size="small"></tree-node>
				</div>
			</div>
			<!-- tree tab -->
			<div v-if="
				!gameEnded
				&& (player.tab === 'none' || tmp.other.splitScreen)
			" id="treeTab" :class="{
				fullWidth: player.tab === 'none' || player.navTab === 'none',
				col: player.tab !== 'none' && player.navTab !== 'none',
				left: player.tab !== 'none' && player.navTab !== 'none',
			}" @scroll.passive="resizeCanvas()">
				<br><br><br><br>
				<overlay-head id="fakeHead" style="visibility: hidden"></overlay-head>
				<layer-tab :layer="player.navTab === 'none' ? player.tab : player.navTab"></layer-tab>
				<bg :layer="player.navTab === 'none' ? player.tab : player.navTab"></bg>
			</div>
			<!-- popups -->
			<div class="popup-container">
				<transition-group name="fade">
					<div v-for="(popup, index) in activePopups" class="popup" :class="popup.type" :key="'p' + popup.id" @click="activePopups.splice(index, 1)" :style="popup.color ? {'background-color': popup.color} : {}">
						<h3>{{ popup.title }}</h3>
						<br>
						<h2 v-html="popup.message"></h2>
					</div>
				</transition-group>
			</div>
			<!-- particles -->
			<div id="particle-container">
				<particle v-for="p in particles" :data="p"></particle>
			</div>
			<!-- layer tab -->
			<div v-if="
				player.navTab !== 'none'
				&& player.tab !== 'none'
				&& !gameEnded
			" @scroll.passive="resizeCanvas()" class="fast tab" :class="{
				fullWidth: player.navTab === 'none' || !tmp.other.splitScreen || !readData(layoutInfo.showTree),
				col: player.navTab !== 'none',
				right: player.navTab !== 'none',
			}">
				<template v-for="layer in LAYERS">
					<layer-tab v-if="player.tab == layer" :layer back="none" spacing="50px"></layer-tab>
				</template>
				<bg :layer="player.tab"></bg>
			</div>
			<!-- background -->
			<div class="bg2" :style="tmp.backgroundStyle"></div>
		</div>`),
	});

	const addNormalComponent = (name, component) => {
		if (typeof customComponents === "object" && isPlainObject(customComponents) && customComponents[name]) return;
		app.component(name, component);
	};

	// data = a function returning the HTML content
	addNormalComponent('display-text', {
		props: ['layer', 'data'],
		template: template(/*html*/`<span class="instant" v-html="data"></span>`),
	});

	// data = a function returning the HTML content
	addNormalComponent('raw-html', {
		props: ['layer', 'data'],
		template: template(/*html*/`<span class="instant" v-html="data"></span>`),
	});

	// data = a function returning the HTML content
	addNormalComponent('custom-resource-display', {
		props: ['layer', 'data'],
		data() { return {run} },
		template: template(/*html*/`<div class="instant" style="margin-top: -13px" v-html="'<br>' + run(data)"></div>`),
	});

	// data = optional height in px or [width in px, height in px]
	addNormalComponent('blank', {
		props: ['layer', 'data'],
		template: template(/*html*/`
			<div class="instant" v-if="!data" style="width: 8px; height: 17px"></div>
			<div class="instant" v-else-if="Array.isArray(data)" :style="{width: data[0], height: data[1]}"></div>
			<div class="instant" v-else :style="{width: '8px', height: data}"><br></div>
		`),
	});

	// data = the URL of the image
	addNormalComponent('display-image', {
		props: ['layer', 'data'],
		template: template(/*html*/`<img class="instant" :src="data" :alt="data">`),
	});

	// data = an array of components to be displayed in a row
	addNormalComponent('row', {
		props: ['layer', 'data'],
		data() { return {tmp} },
		template: template(/*html*/`<div class="upgRow instant" :class="layer">
			<div v-for="item in data">
				<component v-if="!Array.isArray(item)" :is="item" :layer :style="tmp[layer].componentStyles[item]"></component>
				<component v-else-if="item.length == 3" :is="item[0]" :layer :data="item[1]" :style="[tmp[layer].componentStyles[item[0]], item[2] || {}]"></component>
				<component v-else-if="item.length == 2" :is="item[0]" :layer :data="item[1]" :style="tmp[layer].componentStyles[item[0]]"></component>
			</div>
		</div>`),
	});

	// data = an array of components to be displayed in a column
	addNormalComponent('column', {
		props: ['layer', 'data'],
		data() { return {tmp} },
		template: template(/*html*/`<div class="upgCol instant" :class="layer">
			<template v-for="item in data">
				<template v-if="item">
					<component v-if="!Array.isArray(item)" :is="item" :layer :style="tmp[layer].componentStyles[item]"></component>
					<component v-else-if="item.length == 2" :is="item[0]" :layer :data="item[1]" :style="tmp[layer].componentStyles[item[0]]"></component>
					<component v-else-if="item.length == 3" :is="item[0]" :layer :data="item[1]" :style="[
						tmp[layer].componentStyles[item[0]],
						item[2] || {},
					]"></component>
				</template>
			</template>
		</div>`),
	});

	// data = [other layer, tabformat for within proxy]
	addNormalComponent('layer-proxy', {
		props: ['layer', 'data'],
		template: template(/*html*/`<div><column :layer="data[0]" :data="data[1]"></column></div>`),
	});

	// data = the id of the infobox
	addNormalComponent('infobox', {
		props: ['layer', 'data'],
		data() { return {tmp, player} },
		template: template(/*html*/`<div v-if="
			tmp[layer].infoboxes
			&& tmp[layer].infoboxes[data] !== undefined
			&& tmp[layer].infoboxes[data].unlocked
		" class="story instant" :class="layer" :style="[{
			'border-bottom-style': (player.infoboxes[layer][data] ? 'solid' : 'none'),
			'border-color': tmp[layer].color,
		}, tmp[layer].infoboxes[data].style]">
			<button class="story-title" :style="[
				{'background-color': tmp[layer].color},
				tmp[layer].infoboxes[data].titleStyle,
			]" @click="player.infoboxes[layer][data] = !player.infoboxes[layer][data]">
				<span class="story-toggle">{{ player.infoboxes[layer][data] ? "+" : "-" }}</span>
				<span v-html="tmp[layer].infoboxes[data].title || tmp[layer].name"></span>
			</button>
			<div v-if="!player.infoboxes[layer][data]" class="story-text" :style="tmp[layer].infoboxes[data].bodyStyle">
				<span v-html="tmp[layer].infoboxes[data].body || 'Blah'"></span>
			</div>
		</div>`),
	});

	// data = width in px, by default fills the full area
	addNormalComponent('h-line', {
		props: ['layer', 'data'],
		template: template(/*html*/`<hr class="instant hl" :class="layer" :style="data ? {width: data} : {}">`),
	});

	// data = height in px, default is bad
	addNormalComponent('v-line', {
		props: ['layer', 'data'],
		template: template(/*html*/`<div class="instant vl" :class="layer" :style="data ? {height: data} : {}"></div>`),
	});

	// data = array of rows to include, default is all
	addNormalComponent('challenges', {
		props: ['layer', 'data'],
		data() { return {tmp} },
		template: template(/*html*/`<div v-if="tmp[layer].challenges" class="upgCol challenges" :class="layer">
			<div v-for="row in (data === undefined ? tmp[layer].challenges.rows : data)" class="upgRow" :class="layer">
				<template v-for="col in tmp[layer].challenges.cols">
					<challenge v-if="
						tmp[layer].challenges[row * 10 + col] !== undefined
						&& tmp[layer].challenges[row * 10 + col].unlocked
					" :layer :data="row * 10 + col" :style="tmp[layer].componentStyles.challenge"></challenge>
				</template>
			</div>
		</div>`),
	});

	// data = the id of the challenge
	addNormalComponent('challenge', {
		props: ['layer', 'data'],
		data() { return {tmp, options, maxedChallenge, inChallenge, challengeStyle, player, canUseChallenge, startChallenge, challengeButtonText, layers, run, format, modInfo, getCurrentlyText} },
		template: template(/*html*/`<div v-if="
			tmp[layer].challenges
			&& tmp[layer].challenges[data] !== undefined
			&& tmp[layer].challenges[data].unlocked
			&& !(options.hideChallenges && maxedChallenge(layer, data) && !inChallenge(layer, data))
		" class="challenge" :class="[
			[layer]: true,
			challengeStyle(layer, data),
			(player[layer].activeChallenge === data ? 'resetNotify' : ''),
		]" :style="tmp[layer].challenges[data].style">
			<br>
			<h3 v-html="tmp[layer].challenges[data].title"></h3>
			<br><br>
			<button class="longUpg" :class="{[layer]: true, can: canUseChallenge(layer, data)}" :style="{'background-color': tmp[layer].color}" @click="startChallenge(layer, data)">
				{{ challengeButtonText(layer, data) }}
			</button>
			<br><br>
			<span v-if="layers[layer].challenges[data].fullDisplay" v-html="run(layers[layer].challenges[data].fullDisplay, layers[layer].challenges[data])"></span>
			<template v-else>
				<span v-html="tmp[layer].challenges[data].challengeDescription"></span>
				<br>
				Goal: <span v-if="tmp[layer].challenges[data].goalDescription" v-html="tmp[layer].challenges[data].goalDescription"></span>
				<template v-else>
					{{ format(tmp[layer].challenges[data].goal) }} {{ tmp[layer].challenges[data].currencyDisplayName || (modInfo.pointsName || "points") }}
				</template>
				<br>
				Reward: <span v-html="tmp[layer].challenges[data].rewardDescription"></span>
				<template v-if="layers[layer].challenges[data].rewardDisplay !== undefined">
					<br>
					<span v-html="getCurrentlyText()"></span>
					<span v-html="tmp[layer].challenges[data].rewardDisplay
						? run(layers[layer].challenges[data].rewardDisplay, layers[layer].challenges[data], tmp[layer].challenges[data].rewardEffect)
						: format(tmp[layer].challenges[data].rewardEffect)
					"></span>
				</template>
			</template>
			<node-mark :layer :data="tmp[layer].challenges[data].marked" :offset="20" :scale="1.5"></node-mark>
		</div>`),
	});

	// data = array of rows to include, default is all
	addNormalComponent('upgrades', {
		props: ['layer', 'data'],
		data() { return {tmp} },
		template: template(/*html*/`<div v-if="tmp[layer].upgrades" class="upgCol upgrades" :class="layer">
			<div v-for="row in (data === undefined ? tmp[layer].upgrades.rows : data)" class="upgRow" :class="layer">
				<template v-for="col in tmp[layer].upgrades.cols">
					<upgrade v-if="
						tmp[layer].upgrades[row * 10 + col] !== undefined
						&& tmp[layer].upgrades[row * 10 + col].unlocked
					" :layer :data="row * 10 + col" :style="tmp[layer].componentStyles.upgrade"></upgrade>
				</template>
			</div>
		</div>`),
	});

	// data = the id of the upgrade
	addNormalComponent('upgrade', {
		props: ['layer', 'data'],
		data() { return {tmp, buyUpg, hasUpgrade, canAffordUpgrade, layers, run, getCurrentlyText, formatWhole} },
		template: template(/*html*/`<button v-if="
			tmp[layer].upgrades
			&& tmp[layer].upgrades[data] !== undefined
			&& tmp[layer].upgrades[data].unlocked
		" :id="'upgrade-' + layer + '-' + data" class="upg tooltipBox" :class="{
			[layer]: true,
			bought: hasUpgrade(layer, data),
			locked: (!canAffordUpgrade(layer, data) && !hasUpgrade(layer, data)),
			can: (canAffordUpgrade(layer, data) && !hasUpgrade(layer, data)),
		}" :style="[
			(!hasUpgrade(layer, data) && canAffordUpgrade(layer, data) ? {'background-color': tmp[layer].upgrades[data].color ?? tmp[layer].color} : {}),
			tmp[layer].upgrades[data].style
		]" @click="buyUpg(layer, data)">
			<template v-if="tmp[layer].upgrades[data].title">
				<h3 v-html="tmp[layer].upgrades[data].title"></h3>
				<br>
			</template>
			<span v-if="layers[layer].upgrades[data].fullDisplay" v-html="run(layers[layer].upgrades[data].fullDisplay, layers[layer].upgrades[data])"></span>
			<template v-else>
				<span v-html="tmp[layer].upgrades[data].description"></span>
				<template v-if="layers[layer].upgrades[data].effectDisplay">
					<br>
					<span v-html="getCurrentlyText()"></span>
					<span v-html="run(layers[layer].upgrades[data].effectDisplay, layers[layer].upgrades[data], tmp[layer].upgrades[data].effect)"></span>
				</template>
				<br><br>
				<span v-if="layers[layer].upgrades[data].costDisplay" v-html="run(layers[layer].upgrades[data].costDisplay, layers[layer].upgrades[data], tmp[layer].upgrades[data].cost)"></span>
				<template v-else>
					Cost: {{ formatWhole(tmp[layer].upgrades[data].cost) }} {{ tmp[layer].upgrades[data].currencyDisplayName || tmp[layer].upgrades[data].currencyInternalName || tmp[layer].resource }}
				</template>
			</template>
			<tooltip :text="tmp[layer].upgrades[data].tooltip"></tooltip>
		</button>`),
	});

	// data = array of rows to include, default is all
	addNormalComponent('milestones', {
		props: ['layer', 'data'],
		data() { return {tmp, milestoneShown} },
		template: template(/*html*/`<div v-if="tmp[layer].milestones" class="milestones" :class="layer">
			<table><tbody>
				<template v-for="id in (data === undefined ? Object.keys(tmp[layer].milestones) : data)">
					<tr v-if="tmp[layer].milestones[id] !== undefined && tmp[layer].milestones[id].unlocked && milestoneShown(layer, id)">
						<milestone :layer :data="id" :style="tmp[layer].componentStyles.milestone"></milestone>
					</tr>
				</template>
			</tbody></table>
			<br>
		</div>`),
	});

	// data = the id of the milestone
	addNormalComponent('milestone', {
		props: ['layer', 'data'],
		data() { return {tmp, milestoneShown, hasMilestone, run, layers} },
		template: template(/*html*/`<td v-if="
			tmp[layer].milestones
			&& tmp[layer].milestones[data] !== undefined
			&& tmp[layer].milestones[data].unlocked
			&& milestoneShown(layer, data)
		" :style="tmp[layer].milestones[data].style || {}" class="milestone tooltipBox" :class="{
			[layer]: true,
			done: hasMilestone(layer, data),
		}">
			<h3 v-html="tmp[layer].milestones[data].requirementDescription"></h3>
			<br>
			<span v-html="run(layers[layer].milestones[data].effectDescription, layers[layer].milestones[data], tmp[layer].milestones[data].effect)"></span>
			<br>
			<tooltip :text="tmp[layer].milestones[data].tooltip"></tooltip>
			<template v-if="tmp[layer].milestones[data].toggles && hasMilestone(layer, data)">
				<template v-for="toggle in tmp[layer].milestones[data].toggles">
					<toggle :layer :data="toggle" :style="tmp[layer].componentStyles.toggle"></toggle>&nbsp;
				</template>
			</template>
		</td>`),
	});

	// Toggles the boolean value in player[data[0]][data[1]]
	addNormalComponent('toggle', {
		props: ['layer', 'data'],
		data() { return {tmp, toggleAuto, formatOpt, player} },
		template: template(/*html*/`<button class="smallUpg can" :class="layer" :style="{'background-color': tmp[data[0]].color}" @click="toggleAuto(data)">
			{{ formatOpt(player[data[0]][data[1]]) }}
		</button>`),
	});

	addNormalComponent('prestige-button', {
		props: ['layer'],
		data() { return {tmp, prestigeButtonText, doReset} },
		template: template(/*html*/`<button v-if="tmp[layer].type !== 'none'" class="reset" :class="{
			[layer]: true,
			locked: !tmp[layer].canReset,
			can: tmp[layer].canReset,
		}" :style="[
			(tmp[layer].canReset ? {'background-color': tmp[layer].color} : {}),
			tmp[layer].componentStyles['prestige-button'],
		]" v-html="prestigeButtonText(layer)" @click="doReset(layer)"></button>`),
	});

	// Displays the main resource for the layer
	addNormalComponent('main-display', {
		props: ['layer', 'data'],
		data() { return {player, tmp, format, formatWhole} },
		computed: {
			extraMainDisplay() {
				if (typeof extraMainDisplay === 'function') return extraMainDisplay(this.layer);
				return "";
			},
			effectDescription() {
				if (layers[this.layer].effectDescription) return run(layers[this.layer].effectDescription, layers[this.layer]);
				return "";
			},
		},
		template: template(/*html*/`<div>
			<template v-if="player[layer].points.lt('1e1000')">You have </template>
			<h2 :style="{color: tmp[layer].color, 'text-shadow': tmp[layer].color + ' 0px 0px 10px'}">
				{{ data ? format(player[layer].points, data) : formatWhole(player[layer].points) }}
			</h2>&nbsp;
			<span v-if="extraMainDisplay" v-html="extraMainDisplay"></span>
			{{ tmp[layer].resource }}
			<span v-if="effectDescription" v-html="', ' + effectDescription"></span>
			<br><br>
		</div>`),
	});

	// Displays the base resource for the layer, as well as the best and total values for the layer's currency, if tracked
	addNormalComponent('resource-display', {
		props: ['layer'],
		data() { return {tmp, formatWhole, format, player} },
		template: template(/*html*/`<div style="margin-top: -13px">
			<template v-if="tmp[layer].baseAmount">
				<br>
				You have {{ formatWhole(tmp[layer].baseAmount) }} {{ tmp[layer].baseResource }}
			</template>
			<template v-if="tmp[layer].passiveGeneration">
				<br>
				You are gaining {{ format(tmp[layer].resetGain.times(tmp[layer].passiveGeneration)) }} {{ tmp[layer].resource }} per second
			</template>
			<br><br>
			<template v-if="tmp[layer].showBest">
				Your best {{ tmp[layer].resource }} is {{ formatWhole(player[layer].best) }}
				<br>
			</template>
			<template v-if="tmp[layer].showTotal">
				You have made a total of {{ formatWhole(player[layer].total) }} {{ tmp[layer].resource }}
				<br>
			</template>
		</div>`),
	});

	// data = array of rows to include, default is all
	addNormalComponent('buyables', {
		props: ['layer', 'data'],
		data() { return {tmp} },
		template: template(/*html*/`<div v-if="tmp[layer].buyables" class="upgCol buyables" :class="layer">
			<respec-button v-if="
				tmp[layer].buyables.respec
				&& !(tmp[layer].buyables.showRespec !== undefined && tmp[layer].buyables.showRespec == false)
			" :layer :style="[
				{'margin-bottom': '12px'},
				tmp[layer].componentStyles['respec-button'],
			]"></respec-button>
			<div v-for="row in (data === undefined ? tmp[layer].buyables.rows : data)" class="upgRow" :class="layer">
				<template v-for="col in tmp[layer].buyables.cols">
					<buyable v-if="
						tmp[layer].buyables[row * 10 + col] !== undefined
						&& tmp[layer].buyables[row * 10 + col].unlocked
					" :layer :data="row * 10 + col" style="margin: 0 7px"></buyable>
				</template>
				<br>
			</div>
		</div>`),
	});

	// data = the id of the buyable
	addNormalComponent('buyable', {
		props: ['layer', 'data'],
		data() { return {tmp, player, interval: false, buyBuyable, layers, run, getCurrentlyText, formatWhole, newDecimalInf, time: 0} },
		computed: {
			tempBuyable() { return tmp[this.layer].buyables[this.data] },
			canSellOne() { return this.tempBuyable.sellOne && (this.tempBuyable.canSellOne === undefined || this.tempBuyable.canSellOne) },
			canSellAll() { return this.tempBuyable.sellAll && (this.tempBuyable.canSellAll === undefined || this.tempBuyable.canSellAll) },
		},
		methods: {
			start() {
				if (this.interval) return;
				this.interval = setInterval((function() {
					if (this.time >= 5) buyBuyable(this.layer, this.data);
					this.time++;
				}).bind(this), 50);
			},
			stop() {
				clearInterval(this.interval);
				this.interval = false;
				this.time = 0;
			},
		},
		template: template(/*html*/`<div v-if="
			tmp[layer].buyables
			&& tempBuyable !== undefined
			&& tempBuyable.unlocked
		" style="display: grid">
			<button class="buyable tooltipBox" :class="{
				[layer]: true,
				can: tempBuyable.canBuy,
				locked: !tempBuyable.canBuy,
				bought: player[layer].buyables[data].gte(tempBuyable.purchaseLimit),
			}" :style="[
				(tempBuyable.canBuy ? {'background-color': tempBuyable.color ?? tmp[layer].color} : {}),
				tmp[layer].componentStyles.buyable,
				tempBuyable.style,
			]" @click="interval ? null : buyBuyable(layer, data)" :id='"buyable-" + layer + "-" + data' @mousedown="start" @mouseleave="stop" @mouseup="stop" @touchstart="start" @touchend="stop" @touchcancel="stop">
				<template v-if="tempBuyable.title">
					<h2 v-html="tempBuyable.title"></h2>
					<br>
				</template>
				<span v-if="layers[layer].buyables[data].fullDisplay" style="white-space: pre-line" v-html="run(layers[layer].buyables[data].fullDisplay, layers[layer].buyables[data])"></span>
				<template v-else>
					<span v-html="tempBuyable.description"></span>
					<template v-if="layers[layer].buyables[data].effectDisplay">
						<br><br>
						<span v-html="getCurrentlyText()"></span>
						<span v-html="run(layers[layer].buyables[data].effectDisplay, layers[layer].buyables[data], tempBuyable.effect)"></span>
					</template>
					<br><br>
					<span v-if="layers[layer].buyables[data].costDisplay" v-html="run(layers[layer].buyables[data].costDisplay, layers[layer].buyables[data], tempBuyable.cost)"></span>
					<template v-else>
						Cost: {{ formatWhole(tempBuyable.cost) }} {{ tempBuyable.currencyDisplayName || tmp[layer].resource }}
					</template>
					<br><br>
					<span v-if="layers[layer].buyables[data].boughtDisplay" v-html="run(layers[layer].buyables[data].boughtDisplay, layers[layer].buyables[data], player[layer].buyables[data])"></span>
					<template v-else>
						Bought: {{ formatWhole(player[layer].buyables[data]) }}{{ newDecimalInf().neq(tempBuyable.purchaseLimit) ? "/" + formatWhole(tempBuyable.purchaseLimit) : "" }}
					</template>
				</template>
				<node-mark :layer :data='tempBuyable.marked'></node-mark>
				<tooltip :text="tempBuyable.tooltip"></tooltip>
			</button>
			<br v-if="canSellOne || canSellAll">
			<sell-one v-if="canSellOne" :layer :data :style="tmp[layer].componentStyles['sell-one']"></sell-one>
			<sell-all v-if="canSellAll" :layer :data :style="tmp[layer].componentStyles['sell-all']"></sell-all>
		</div>`),
	});

	addNormalComponent('respec-button', {
		props: ['layer'],
		data() { return {tmp, player, respecBuyables} },
		template: template(/*html*/`<div v-if="
			tmp[layer].buyables
			&& tmp[layer].buyables.respec
			&& (tmp[layer].buyables.showRespec === undefined || tmp[layer].buyables.showRespec)
		">
			<div class="tooltipBox respecCheckbox" :class="layer">
				<input type="checkbox" v-model="player[layer].noRespecConfirm">
				<tooltip text="Disable respec confirmation"></tooltip>
			</div>
			<button @click="respecBuyables(layer)" class="longUpg" :class="{
				[layer]: true,
				can: player[layer].unlocked,
				locked: !player[layer].unlocked
			}" style="margin-right: 18px">
				{{ tmp[layer].buyables.respecText || "Respec" }}
			</button>
		</div>`),
	});

	// data = array of rows to include, default is all
	addNormalComponent('clickables', {
		props: ['layer', 'data'],
		data() { return {tmp} },
		template: template(/*html*/`<div v-if="tmp[layer].clickables" class="upgCol clickables" :class="layer">
			<master-button v-if="
				tmp[layer].clickables.masterButtonPress
				&& (tmp[layer].clickables.showMasterButton === undefined || tmp[layer].clickables.showMasterButton)
			" :layer :style="[
				{'margin-bottom': '12px'},
				tmp[layer].componentStyles['master-button'],
			]"></master-button>
			<div v-for="row in (data === undefined ? tmp[layer].clickables.rows : data)" class="upgRow" :class="layer">
				<template v-for="col in tmp[layer].clickables.cols">
					<clickable v-if="
						tmp[layer].clickables[row * 10 + col] !== undefined
						&& tmp[layer].clickables[row * 10 + col].unlocked
					" :layer :data="row * 10 + col" :style="[
						{margin: '0 7px'},
						tmp[layer].componentStyles.clickable
					]"></clickable>
				</template>
				<br>
			</div>
		</div>`),
	});

	// data = the id of the clickable
	addNormalComponent('clickable', {
		props: ['layer', 'data'],
		data() { return {tmp, interval: false, clickClickable, run, layers, time: 0} },
		methods: {
			start() {
				if (this.interval || !layers[this.layer].clickables[this.data].onHold) return;
				this.interval = setInterval((function() {
					const c = layers[this.layer].clickables[this.data];
					if (this.time >= 5 && run(c.canClick, c)) run(c.onHold, c);
					this.time++;
				}).bind(this), 50);
			},
			stop() {
				clearInterval(this.interval);
				this.interval = false;
				this.time = 0;
			},
		},
		template: template(/*html*/`<button v-if="
			tmp[layer].clickables
			&& tmp[layer].clickables[data] !== undefined
			&& tmp[layer].clickables[data].unlocked
		" class="upg tooltipBox" :class="{
			[layer]: true,
			can: tmp[layer].clickables[data].canClick,
			locked: !tmp[layer].clickables[data].canClick,
		}" :style="[
			(tmp[layer].clickables[data].canClick ? {'background-color': tmp[layer].clickables[data].color ?? tmp[layer].color} : {}),
			tmp[layer].clickables[data].style,
		]" @click="interval ? null : clickClickable(layer, data)" :id='"clickable-" + layer + "-" + data' @mousedown="start" @mouseleave="stop" @mouseup="stop" @touchstart="start" @touchend="stop" @touchcancel="stop">
			<template v-if="tmp[layer].clickables[data].title">
				<h2 v-html="tmp[layer].clickables[data].title"></h2>
				<br>
			</template>
			<span style="white-space: pre-line" v-html="run(layers[layer].clickables[data].display, layers[layer].clickables[data])"></span>
			<node-mark :layer :data="tmp[layer].clickables[data].marked"></node-mark>
			<tooltip :text="tmp[layer].clickables[data].tooltip"></tooltip>
		</button>`),
	});

	addNormalComponent('master-button', {
		props: ['layer'],
		data() { return {tmp, run, player} },
		template: template(/*html*/`<button v-if="
			tmp[layer].clickables
			&& tmp[layer].clickables.masterButtonPress
			&& (tmp[layer].clickables.showMasterButton === undefined || tmp[layer].clickables.showMasterButton)
		" class="longUpg" :class="{
			[layer]: true,
			can: player[layer].unlocked,
			locked: !player[layer].unlocked,
		}" @click="run(tmp[layer].clickables.masterButtonPress, tmp[layer].clickables)">
			{{ tmp[layer].clickables.masterButtonText || "Click me!" }}
		</button>`),
	});

	// data = array of rows to include, default is all
	addNormalComponent('grid', {
		props: ['layer', 'data'],
		data() { return {tmp, run, layers} },
		template: template(/*html*/`<div v-if="tmp[layer].grid" class="upgCol grid" :class="layer">
			<div v-for="row in (data === undefined ? tmp[layer].grid.rows : data)" class="upgRow" :class="layer">
				<template v-for="col in tmp[layer].grid.cols">
					<gridable v-if="run(layers[layer].grid.getUnlocked, layers[layer].grid, row * 100 + col)" :layer :data="row * 100 + col" :style="[
						{margin: '1px'},
						tmp[layer].componentStyles.gridable
					]"></gridable>
				</template>
				<br>
			</div>
		</div>`),
	});

	// data = the max width of the grid or [max width, array of rows]
	addNormalComponent('contained-grid', {
		props: ['layer', 'data'],
		data() { return {tmp, run, layers} },
		template: template(/*html*/`<div v-if="tmp[layer].grid"
			class="upgCol grid" :class="layer"
			style="width: fit-content; overflow: auto; overscroll-behavior-x: none" :style="{'max-width': (Array.isArray(data) ? data[0] : data)}"
		>
			<div v-for="row in (Array.isArray(data)
				? data[1]
				: Math.min(tmp[layer].grid.rows, tmp[layer].grid.maxRows)
			)" class="upgRow" :class="layer" style="max-width: none; flex-wrap: nowrap; justify-content: initial">
				<template v-for="col in Math.min(tmp[layer].grid.cols, tmp[layer].grid.maxCols)">
					<gridable v-if="run(layers[layer].grid.getUnlocked, layers[layer].grid, row * 100 + col)" :layer :data="row * 100 + col" :style="[
						{margin: '1px'},
						tmp[layer].componentStyles.gridable
					]"></gridable>
				</template>
				<br>
			</div>
		</div>`),
	});

	// data = the id of the gridable
	addNormalComponent('gridable', {
		props: ['layer', 'data'],
		data() { return {tmp, player, run, layers, gridRun, clickGrid, interval: false, time: 0} },
		computed: {
			canClick() {
				return gridRun(this.layer, 'getCanClick', player[this.layer].grid[this.data], this.data);
			},
		},
		methods: {
			start() {
				if (this.interval || !layers[this.layer].grid.onHold) return;
				this.interval = setInterval((function() {
					if (this.time >= 5 && gridRun(this.layer, 'getCanClick', player[this.layer].grid[this.data], this.data)) {
						gridRun(this.layer, 'onHold', player[this.layer].grid[this.data], this.data);
					}
					this.time++;
				}).bind(this), 50);
			},
			stop() {
				clearInterval(this.interval);
				this.interval = false;
				this.time = 0;
			},
		},
		template: template(/*html*/`<button v-if="
			tmp[layer].grid
			&& player[layer].grid[data] !== undefined
			&& run(layers[layer].grid.getUnlocked, layers[layer].grid, data)
		" class="tile tooltipBox" :class="{
			[layer]: true,
			can: canClick,
			locked: !canClick,
		}" :style="[
			(canClick ? {'background-color': tmp[layer].color} : {}),
			gridRun(layer, 'getStyle', player[this.layer].grid[this.data], this.data),
		]" @click="clickGrid(layer, data)" @mousedown="start" @mouseleave="stop" @mouseup="stop" @touchstart="start" @touchend="stop" @touchcancel="stop">
			<span v-if="layers[layer].grid.getTitle">
				<h3 v-html="gridRun(this.layer, 'getTitle', player[this.layer].grid[this.data], this.data)"></h3>
				<br>
			</span>
			<span style="white-space: pre-line" v-html="gridRun(this.layer, 'getDisplay', player[this.layer].grid[this.data], this.data)"></span>
			<tooltip :text="gridRun(this.layer, 'getTooltip', player[this.layer].grid[this.data], this.data)"></tooltip>
		</button>`),
	});

	// data = id of microtab family
	addNormalComponent('microtabs', {
		props: ['layer', 'data'],
		data() { return {tmp, player} },
		computed: {
			currentTab() { return player.subtabs[layer][data] },
		},
		template: template(/*html*/`<div v-if="tmp[layer].microtabs" style="border-style: solid">
			<div class="upgCol instant" :class="layer">
				<tab-buttons :layer :data="tmp[layer].microtabs[data]" :name="data" :style="tmp[layer].componentStyles['tab-buttons']"></tab-buttons>
			</div>
			<layer-tab v-if="tmp[layer].microtabs[data][player.subtabs[layer][data]].embedLayer" :layer="tmp[layer].microtabs[data][player.subtabs[layer][data]].embedLayer" :embedded="true"></layer-tab>
			<column v-else :style="tmp[layer].microtabs[data][player.subtabs[layer][data]].style" :layer :data="tmp[layer].microtabs[data][player.subtabs[layer][data]].content"></column>
		</div>`),
	});

	// data = id of the bar
	addNormalComponent('bar', {
		props: ['layer', 'data'],
		data() { return {tmp, run, layers} },
		computed: {
			style() { return constructBarStyle(this.layer, this.data) },
		},
		template: template(/*html*/`<div v-if="tmp[layer].bars && tmp[layer].bars[data].unlocked" class="bar" :class="layer" style="position: relative">
			<div style="display: table" :style="[
				tmp[layer].bars[data].style,
				style.dims,
			]">
				<div class="overlayTextContainer barBorder" :style="[
					tmp[layer].bars[data].borderStyle,
					style.dims,
				]">
					<span class="overlayText" :style="[
						tmp[layer].bars[data].style,
						tmp[layer].bars[data].textStyle,
					]" v-html="run(layers[layer].bars[data].display, layers[layer].bars[data])"></span>
				</div>
				<div class="barBG barBorder" :style="[
					tmp[layer].bars[data].style,
					tmp[layer].bars[data].baseStyle,
					tmp[layer].bars[data].borderStyle,
					style.dims,
				]">
					<div class="fill" :style="[
						tmp[layer].bars[data].style,
						tmp[layer].bars[data].fillStyle,
						style.fillDims,
					]"></div>
				</div>
			</div>
		</div>`),
	});

	// data = array of rows to include, default is all
	addNormalComponent('achievements', {
		props: ['layer', 'data'],
		data() { return {tmp} },
		template: template(/*html*/`<div v-if="tmp[layer].achievements" class="upgCol achievements" :class="layer">
			<div v-for="row in (data === undefined ? tmp[layer].achievements.rows : data)" class="upgRow" :class="layer">
				<template v-for="col in tmp[layer].achievements.cols">
					<achievement v-if="
						tmp[layer].achievements[row * 10 + col] !== undefined
						&& tmp[layer].achievements[row * 10 + col].unlocked
					" :layer :data="row * 10 + col" :style="tmp[layer].componentStyles.achievement"></achievement>
				</template>
			</div>
		</div>`),
	});

	// data = the id of the achievement
	addNormalComponent('achievement', {
		props: ['layer', 'data'],
		data() { return {tmp, hasAchievement, achievementStyle} },
		computed: {
			tooltipText() {
				if (tmp[this.layer].achievements[this.data].tooltip === "") return "";
				if (hasAchievement(this.layer, this.data)) {
					if (tmp[this.layer].achievements[this.data].doneTooltip) return tmp[this.layer].achievements[this.data].doneTooltip;
					if (tmp[this.layer].achievements[this.data].tooltip) return tmp[this.layer].achievements[this.data].tooltip;
					return "You did it!";
				}
				if (tmp[this.layer].achievements[this.data].goalTooltip) return tmp[this.layer].achievements[this.data].goalTooltip;
				if (tmp[this.layer].achievements[this.data].tooltip) return tmp[this.layer].achievements[this.data].tooltip;
				return "LOCKED";
			},
		},
		template: template(/*html*/`<div v-if="
			tmp[layer].achievements
			&& tmp[layer].achievements[data] !== undefined
			&& tmp[layer].achievements[data].unlocked
		" class="achievement tooltipBox" :class="{
			[layer]: true,
			locked: !hasAchievement(layer, data),
			bought: hasAchievement(layer, data),
		}" :style="achievementStyle(layer, data)">
			<tooltip :text="tooltipText"></tooltip>
			<span v-if="tmp[layer].achievements[data].name">
				<br>
				<h3 :style="tmp[layer].achievements[data].textStyle" v-html="tmp[layer].achievements[data].name"></h3>
				<br>
			</span>
		</div>`),
	});

	// data = an array with the structure of the tree
	addNormalComponent('tree', {
		props: ['layer', 'data'],
		data() { return {layoutInfo, tmp, nodeShown, getNormalHTMLBranchStyles} },
		methods: {
			updateBranches() { updateHTMLBranchStyles(this.$refs.branch) },
		},
		template: template(/*html*/`<div>
			<div v-for="row in data" class="treeRow" :class="layer">
				<div v-for="node in row" class="stackingContext">
					<tree-node :node :prev="layer"></tree-node>
					<div v-if="layoutInfo.htmlBranches" class="branches">
						<template v-for="branch in tmp[node].branches">
							<div v-if="
								nodeShown(node)
								&& nodeShown(Array.isArray(branch) ? branch[0] : branch)
							" class="branch" :style="getNormalHTMLBranchStyles(branch)" ref="branch" :data-id="node" :data-data="branch"></div>
						</template>
					</div>
				</div>
			</div>
		</div>`),
		mounted() {
			this.updateBranches();
			addEventListener("resize", this.updateBranches);
		},
		updated() {
			this.updateBranches();
		},
		beforeUnmount() {
			removeEventListener("resize", this.updateBranches);
		},
	});

	// data = an array with the structure of the tree
	addNormalComponent('upgrade-tree', {
		props: ['layer', 'data'],
		template: template(/*html*/`<thing-tree :layer :data type="upgrade"></thing-tree>`),
	});

	// data = an array with the structure of the tree
	addNormalComponent('buyable-tree', {
		props: ['layer', 'data'],
		template: template(/*html*/`<thing-tree :layer :data type="buyable"></thing-tree>`),
	});

	// data = an array with the structure of the tree
	addNormalComponent('clickable-tree', {
		props: ['layer', 'data'],
		template: template(/*html*/`<thing-tree :layer :data type="clickable"></thing-tree>`),
	});

	// data = an array with the structure of the tree
	addNormalComponent('thing-tree', {
		props: ['layer', 'data', 'type'],
		data() { return {tmp, layoutInfo, getNormalHTMLBranchStyles} },
		methods: {
			updateBranches() { updateHTMLBranchStyles(this.$refs.branch, this.type + "-" + this.layer + "-") },
		},
		template: template(/*html*/`<div>
			<div v-for="row in data" class="treeRow" :class="layer">
				<div v-for="id in row" class="stackingContext">
					<component v-if="
						tmp[layer][type + 's'][id] !== undefined
						&& tmp[layer][type + 's'][id].unlocked
					" :is="type" :layer :data="id" :style="tmp[layer].componentStyles[type]" class="treeThing"></component>
					<div v-if="layoutInfo.htmlBranches" class="branches">
						<template v-for="branch in tmp[layer][type + 's'][id].branches">
							<div v-if="
								tmp[layer][type + 's'][Array.isArray(branch)
									? branch[0]
									: branch].unlocked
							" class="branch" :style="getNormalHTMLBranchStyles(branch)" ref="branch" :data-id="id" :data-data="branch"></div>
						</template>
					</div>
				</div>
			</div>
		</div>`),
		mounted() {
			this.updateBranches();
			addEventListener("resize", this.updateBranches);
		},
		updated() {
			this.updateBranches();
		},
		beforeUnmount() {
			removeEventListener("resize", this.updateBranches);
		},
	});

	// Updates the value in player[layer][data]
	addNormalComponent('text-input', {
		props: ['layer', 'data'],
		data() { return {player, focused} },
		methods: {
			updateValue() {
				const value = document.getElementById('input-' + this.layer + '-' + this.data).value;
				player[this.layer][this.data] = toValue(value, player[this.layer][this.data]);
			},
		},
		template: template(/*html*/`<input type="text" :id="'input-' + layer + '-' + data" :value="player[layer][data].toString()" class="instant" :class="layer" @focus="focused = true" @blur="focused = false" @change="updateValue()">`),
	});

	// Updates the value in player[layer][data[0]] (min=data[1], max=data[2])
	addNormalComponent('slider', {
		props: ['layer', 'data'],
		data() { return {player} },
		template: template(/*html*/`<div class="tooltipBox" :class="layer">
			<tooltip :text="player[layer][data[0]]"></tooltip>
			<input type="range" v-model="player[layer][data[0]]" :min="data[1]" :max="data[2]">
		</div>`),
	});

	// Updates the value in player[layer][data[0]], the options are an array in data[1]
	addNormalComponent('drop-down', {
		props: ['layer', 'data'],
		data() { return {player} },
		template: template(/*html*/`<select v-model="player[layer][data[0]]" :class="layer">
			<option v-for="item in data[1]" :value="item">
				{{ item }}
			</option>
		</select>`),
	});

	// data = the id of the corresponding buyable
	addNormalComponent('sell-one', {
		props: ['layer', 'data'],
		data() { return {tmp, run, player} },
		template: template(/*html*/`<button v-if="
			tmp[layer].buyables
			&& tmp[layer].buyables[data].sellOne
			&& (tmp[layer].buyables[data].canSellOne === undefined || tmp[layer].buyables[data].canSellOne)
		" class="longUpg" :class="{
			[layer]: true,
			can: player[layer].unlocked,
			locked: !player[layer].unlocked,
		}" @click="run(tmp[layer].buyables[data].sellOne, tmp[layer].buyables[data])">
			{{ tmp[layer].buyables.sellOneText || "Sell One" }}
		</button>`),
	});

	// data = the id of the corresponding buyable
	addNormalComponent('sell-all', {
		props: ['layer', 'data'],
		data() { return {tmp, run, player} },
		template: template(/*html*/`<button v-if="
			tmp[layer].buyables
			&& tmp[layer].buyables[data].sellAll
			&& (tmp[layer].buyables[data].canSellAll === undefined || tmp[layer].buyables[data].canSellAll)
		" class="longUpg" :class="{
			[layer]: true,
			can: player[layer].unlocked,
			locked: !player[layer].unlocked,
		}" @click="run(tmp[layer].buyables[data].sellAll, tmp[layer].buyables[data])">
			{{ tmp[layer].buyables.sellAllText || "Sell All" }}
		</button>`),
	});

	// system components below

	addNormalComponent('node-mark', {
		props: {layer: {}, data: {}, offset: {default: 0}, scale: {default: 1}},
		template: template(/*html*/`<div v-if="data">
			<div v-if="data === true" class="star" :class="layer" :style='{
				position: "absolute",
				left: (offset - 10) + "px",
				top: (offset - 10) + "px",
				transform: "scale(" + (scale || 1) + ")",
			}'></div>
			<img v-else :src="data" class="mark" :class="layer" :style='{
				position: "absolute",
				left: (offset - 22) + "px",
				top: (offset - 15) + "px",
				transform: "scale(" + (scale || 1) + ")",
			}'>
		</div>`),
	});

	addNormalComponent('tab-buttons', {
		props: ['layer', 'data', 'name'],
		data() { return {subtabShouldNotify, subtabResetNotify, tmp, defaultGlow} },
		methods: {
			changeTab(tab) {
				player.subtabs[this.layer][this.name] = tab;
				updateTabFormats();
				needCanvasUpdate = true;
			},
		},
		template: template(/*html*/`<div class="upgRow tabs" :class="layer">
			<div v-for="tab in Object.keys(data)">
				<button v-if="data[tab].unlocked === undefined || data[tab].unlocked" class="tabButton" :class="{
					[layer]: true,
					notify: subtabShouldNotify(layer, name, tab),
					resetNotify: subtabResetNotify(layer, name, tab),
				}" :style="[
					{'border-color': tmp[layer].color},
					(subtabShouldNotify(layer, name, tab)
						? {'box-shadow': 'var(--hqProperty2a), 0 0 20px' + (data[tab].glowColor || defaultGlow)}
						: {}),
					tmp[layer].componentStyles['tab-button'],
					data[tab].buttonStyle,
				]" @click="changeTab(tab)">
					{{ tab }}
				</button>
			</div>
		</div>`),
	});

	addNormalComponent('tree-node', {
		props: ['node', 'size', 'prev'],
		data() { return {nodeShown, tmp, player, constructNodeStyle} },
		computed: {
			layer() { return isPlainObject(this.node) ? this.node.layer : this.node },
			isAlias() { return isPlainObject(this.node) && this.node.isAlias },
			symbol() { return this.isAlias ? tmp[this.layer].alias.symbol : tmp[this.layer].symbol },
			tooltipText() {
				if (typeof overrideTooltip === 'function' && overrideTooltip(this.layer)) {
					return overrideTooltip(this.layer);
				}
				if (tmp[this.layer].tooltip === "") {
					return false;
				}
				if (tmp[this.layer].isLayer) {
					if (player[this.layer].unlocked) {
						if (tmp[this.layer].tooltip) return tmp[this.layer].tooltip;
						return formatWhole(player[this.layer].points) + ' ' + tmp[this.layer].resource;
					}
					if (tmp[this.layer].tooltipLocked) return tmp[this.layer].tooltipLocked;
					if (tmp[this.layer].deactivated) return (tmp[this.layer].name || tmp[this.layer].resource) + ' is deactivated';
					return 'Reach ' + formatWhole(tmp[this.layer].requires) + ' ' + tmp[this.layer].baseResource + ' to unlock (You have ' + formatWhole(tmp[this.layer].baseAmount) + ' ' + tmp[this.layer].baseResource + ')';
				}
				if (tmp[this.layer].canClick) {
					if (tmp[this.layer].tooltip) return tmp[this.layer].tooltip;
					return 'I am a button!';
				}
				if (tmp[this.layer].tooltipLocked) return tmp[this.layer].tooltipLocked;
				return 'I am a button!';
			},
		},
		methods: {
			onClick() {
				if (shiftDown && options.forceTooltips) {
					player[this.layer].forceTooltip = !player[this.layer].forceTooltip;
				} else if (typeof overrideTreeNodeClick === 'function' && typeof overrideTreeNodeClick(this.layer) === 'function') {
					overrideTreeNodeClick(this.layer)();
				} else if (tmp[this.layer].isLayer) {
					if (tmp[this.layer].leftTab) showNavTab(this.layer, this.prev);
					else showTab(this.layer, this.prev);
				} else {
					run(layers[this.layer].onClick, layers[this.layer]);
				}
			},
		},
		template: template(/*html*/`<button v-if="nodeShown(layer)" :id="layer + (isAlias ? '-alias' : '')" class="tooltipBox" :class="{
			treeNode: tmp[layer].isLayer,
			treeButton: !tmp[layer].isLayer,
			smallNode: size === 'small',
			[layer]: true,
			forceTooltip: player[layer].forceTooltip,
			ghost: tmp[layer].layerShown === 'ghost',
			hidden: !tmp[layer].layerShown,
			locked: !(tmp[layer].isLayer ? (player[layer].unlocked || tmp[layer].canReset) : tmp[layer].canClick),
			notify: tmp[layer].notify && player[layer].unlocked,
			resetNotify: tmp[layer].prestigeNotify,
			can: (tmp[layer].isLayer ? (player[layer].unlocked || tmp[layer].canReset) : tmp[layer].canClick),
		}" :style="constructNodeStyle(layer, isAlias)" @click="onClick">
			<span class="nodeLabel" v-html="(symbol && tmp[layer].image === undefined) ? symbol : ''"></span>
			<tooltip :text="tooltipText"></tooltip>
			<node-mark :layer :data='tmp[layer].marked'></node-mark>
		</button>`),
	});

	addNormalComponent('layer-tab', {
		props: ['layer', 'back', 'spacing', 'embedded'],
		data() { return {tmp, player, goBack} },
		template: template(/*html*/`<div class="noBackground" :style="[
			tmp[layer].style || {},
			(tmp[layer].tabFormat && !Array.isArray(tmp[layer].tabFormat))
				? tmp[layer].tabFormat[player.subtabs[layer].mainTabs].style
				: {}
		]">
			<button v-if="back" :class="back === 'big' ? 'big back' : 'back'" @click="goBack(layer)">&#8592;</button>
			<template v-if="tmp[layer].tabFormat">
				<template v-if="Array.isArray(tmp[layer].tabFormat)">
					<div v-if="spacing" :style="{height: spacing}"></div>
					<column :layer :data="tmp[layer].tabFormat"></column>
				</template>
				<template v-else>
					<div class="upgCol" :class="layer" style="margin-bottom: 24px" :style="{
						'padding-top': (embedded ? 0 : '25px'),
						'margin-top': (embedded ? '-10px' : 0),
					}">
						<tab-buttons :style="tmp[layer].componentStyles['tab-buttons']" :layer :data="tmp[layer].tabFormat" name="mainTabs"></tab-buttons>
					</div>
					<layer-tab v-if="tmp[layer].tabFormat[player.subtabs[layer].mainTabs].embedLayer" :layer="tmp[layer].tabFormat[player.subtabs[layer].mainTabs].embedLayer" :embedded="true"></layer-tab>
					<column v-else :layer :data="tmp[layer].tabFormat[player.subtabs[layer].mainTabs].content"></column>
				</template>
			</template>
			<template v-else>
				<div v-if="spacing" :style="{height: spacing}"></div>
				<infobox v-if="tmp[layer].infoboxes" :layer :data="Object.keys(tmp[layer].infoboxes)[0]"></infobox>
				<main-display :style="tmp[layer].componentStyles['main-display']" :layer></main-display>
				<div v-if="tmp[layer].type !== 'none'">
					<prestige-button :style="tmp[layer].componentStyles['prestige-button']" :layer></prestige-button>
				</div>
				<resource-display :style="tmp[layer].componentStyles['resource-display']" :layer>
				</resource-display>
				<milestones :style="tmp[layer].componentStyles.milestones" :layer></milestones>
				<div v-if="Array.isArray(tmp[layer].midsection)">
					<column :layer :data="tmp[layer].midsection"></column>
				</div>
				<clickables :style="tmp[layer].componentStyles.clickables" :layer></clickables>
				<buyables :style="tmp[layer].componentStyles.buyables" :layer></buyables>
				<upgrades :style="tmp[layer].componentStyles.upgrades" :layer></upgrades>
				<challenges :style="tmp[layer].componentStyles.challenges" :layer></challenges>
				<achievements :style="tmp[layer].componentStyles.achievements" :layer></achievements>
				<br><br>
			</template>
		</div>`),
	});

	addNormalComponent('overlay-head', {
		data() { return {player, format, formatTime, modInfo, tmp} },
		computed: {
			pausedDisplay() {
				if (typeof pausedDisplay === 'function') return pausedDisplay();
				if (typeof pausedDisplay !== 'undefined') return pausedDisplay;
			},
			overridePointDisplay() {
				if (typeof overridePointDisplay === 'function') return overridePointDisplay();
			},
			canGenPoints() {
				if (typeof canGenPoints === 'function') return canGenPoints();
				if (typeof canGenPoints !== 'undefined') return canGenPoints;
				return true;
			},
			pointGenDisplay() {
				if (tmp.other.oompsMag !== 0) {
					if (tmp.other.oompsMag < 0) return format(tmp.other.oomps) + " OOM^OOMs/sec";
					if (tmp.other.oompsMag > 1) return format(tmp.other.oomps) + " OOM^" + tmp.other.oompsMag + "s/sec";
					return format(tmp.other.oomps) + " OOMs/sec";
				}
				if (typeof getPointGen === 'function') return format(getPointGen()) + "/sec";
				return "0/sec";
			},
		},
		template: template(/*html*/`<div class="overlayThing" style="
			padding-bottom: 10px;
			background-image: linear-gradient(var(--background), color-mix(in srgb, var(--background) 80%, transparent), color-mix(in srgb, var(--background) 60%, transparent), color-mix(in srgb, var(--background) 40%, transparent), transparent);
			z-index: 1000;
			position: relative;
		">
			<div v-if="player.devSpeed === 0 && pausedDisplay">
				<br>{{ pausedDisplay }}<br>
			</div>
			<div v-else-if="player.devSpeed !== undefined && player.devSpeed !== 1">
				<br>Dev Speed: {{ format(player.devSpeed) }}x<br>
			</div>
			<div v-if="player.offTime !== undefined">
				<br>Offline Time: {{ formatTime(player.offTime.remain) }}<br>
			</div>
			<br>
			<div v-if="overridePointDisplay" v-html="overridePointDisplay"></div>
			<div v-else>
				<template v-if="player.points.lt('1e1000')">You have </template>
				<h2 class="points">{{ format(player.points) }}</h2>
				<template v-if="player.points.lt('e1000000')">{{ " " + (modInfo.pointsName || "points") }}</template>
				<div v-if="canGenPoints">{{ pointGenDisplay }}</div>
			</div>
			<template v-for="thing in tmp.displayThings">
				<div v-if="thing" v-html="thing"></div>
			</template>
		</div>`),
	});

	addNormalComponent('info-tab', {
		data() { return {modInfo, VERSION, TMT_VERSION, showTab, format, formatTime, hotkeys, player, tmp} },
		computed: {
			endPoints() {if (typeof endPoints !== "undefined") return endPoints},
		},
		template: template(/*html*/`<div>
			<h2>{{ modInfo.name }}</h2><br>
			<h3>{{ VERSION.withName }}</h3><br>
			<template v-if="modInfo.author">
				Made by {{ modInfo.author }}<br>
			</template>
			<br>
			The Modding Tree <a href="https://github.com/Acamaeda/The-Modding-Tree/blob/master/changelog.md" target="_blank" style="font-size: 14px; display: inline">{{ TMT_VERSION.tmtNum }}</a> by Acamaeda and FlamemasterNXF
			<br>
			The Prestige Tree made by Jacorb and Aarex
			<br><br>
			<a @click="showTab('changelog-tab')">Changelog</a>
			<br><br>
			<span v-if="modInfo.discordLink">
				<a :href="modInfo.discordLink" target="_blank">{{ modInfo.discordName }}</a>
				<br><br>
			</span>
			<a href="https://discord.gg/F3xveHV" target="_blank" :style="modInfo.discordLink ? {'font-size': '16px'} : {}">The Modding Tree Discord</a>
			<br><br>
			<a href="https://discord.gg/wwQfgPa" target="_blank" style="font-size: 16px">Main Prestige Tree server</a>
			<br>
			<template v-if="endPoints !== undefined">
				<br>Current Endgame: {{ format(endPoints) }} {{ modInfo.pointsName || "points" }}<br>
			</template>
			<br>
			Time Played: {{ formatTime(player.timePlayed) }}
			<br><br>
			<h3>Hotkeys</h3>
			<br><br>
			<template v-for="key in hotkeys">
				<template v-if="player[key.layer].unlocked && tmp[key.layer].hotkeys[key.id].unlocked">
					{{ key.description }}<br>
				</template>
			</template>
			<br>
			${mainPage ? `` : `<a href="../index.html">Back to main page</a><br><br>`}
		</div>`),
	});

	addNormalComponent('options-tab', {
		data() { return {optionGrid, run} },
		methods: {
			onClick(item) {
				if (item.onClick === toggleOpt && item.opt) {
					item.onClick(item.opt);
				} else if (item.onClick instanceof Function) {
					item.onClick();
				}
			},
		},
		template: template(/*html*/`<table><tbody>
			<tr v-for="row in optionGrid">
				<td v-for="item in row">
					<button class="opt" @click="onClick(item)">
						{{ run(item.text, item) ?? "" }}
					</button>
				</td>
			</tr>
		</tbody></table>`),
	});

	addNormalComponent('tooltip', {
		props: ['text'],
		template: template(/*html*/`<div v-if="text" class="tooltip" v-html="text"></div>`),
	});

	addNormalComponent('particle', {
		props: ['data'],
		data() { return {constructParticleStyle, run, getParticleImage} },
		template: template(/*html*/`<div class="particle instant" :style="[
			constructParticleStyle(data, ${mainPage}),
			data.style,
		]" @click="run(data.onClick, data)" @mouseenter="run(data.onMouseOver, data)" @mouseleave="run(data.onMouseLeave, data)">
			<svg v-if="data.color" viewBox="0 0 1 1">
				<mask :id="'pmask' + data.id">
					<image :href="getParticleImage(data, ${mainPage})" x="0" y="0" :width="data.width" :height="data.height"></image>
				</mask>
			</svg>
			<span v-if="data.text" v-html="data.text"></span>
		</div>`),
	});

	addNormalComponent('bg', {
		props: ['layer'],
		data() { return {tmp, player} },
		template: template(/*html*/`<div class="bg" :class="layer" :style="[
			tmp[layer].style || {},
			(tmp[layer].tabFormat && !Array.isArray(tmp[layer].tabFormat)
				? tmp[layer].tabFormat[player.subtabs[layer].mainTabs].style
				: {}),
		]"></div>`),
	});

	// add custom components
	if (typeof customComponents === "object" && isPlainObject(customComponents)) {
		for (const name in customComponents) {
			app.component(name, customComponents[name]);
		}
	}

	// mount the vue app
	app.mount(document.body);
}
