const MY_HOST_NAME = location.protocol + '//' + location.hostname;
const MY_ORIGIN_HOST = location.hostname; // "topluyo.com", IP veya localhost gibi karşılaştırmalar için

const MESSAGE = {};
MESSAGE.BigIntFix = function (obj) {
	function stringify(data) {
		const seen = new WeakSet();

		return JSON.stringify(
			data,
			(_, v) => {
				if (typeof v === "bigint") return v.toString();

				if (typeof v === "object" && v !== null) {
					if (seen.has(v)) return "[Circular]";
					seen.add(v);
				}

				return v;
			},
			2
		);
	}

	return JSON.parse(stringify(obj));
};

MESSAGE._events = [];
MESSAGE.on = function (type, event) {
	MESSAGE._events.push({ type, event });
};

function isAllowedOrigin(origin) {
	if (!origin) return false;

	try {
		const parsed = new URL(origin);
		const host = parsed.hostname;

		return (
			host === MY_ORIGIN_HOST ||
			host.endsWith("." + MY_ORIGIN_HOST) ||
			host === "topluyo.com" ||
			host.endsWith(".topluyo.com")
		);
	} catch {
		return origin.endsWith("topluyo.com") || origin.endsWith(MY_ORIGIN_HOST);
	}
}

// Bir URL'nin gercek origin'i; cozulemezse (data:, srcdoc, "null"...) null.
function originOf(url) {
	try {
		const origin = new URL(url, location.href).origin;
		return origin && origin !== "null" ? origin : null;
	} catch {
		return null;
	}
}

// iframe'in hedef origin'i. src yoksa/about:blank ise iframe parent origin'ini miras alir.
function iframeOrigin(iframe) {
	const src = iframe.getAttribute("src");
	if (!src || src === "about:blank") return location.origin;
	return originOf(src);
}

// Ust pencereye "gercek" origin ile gonderir. MESSAGE.up ile ayni hedef listesi
// kullanilir; eslesmeyen origin'lere gonderim tarayici tarafindan sessizce atilir.
MESSAGE.postToParent = function (message) {
	const targets = [
		location.origin,
		MY_HOST_NAME,
		"https://topluyo.com",
		"https://alfa.topluyo.com",
		"https://app.topluyo.com"
	];

	[...new Set(targets)].forEach((targetOrigin) => {
		try {
			window.parent.postMessage(message, targetOrigin);
		} catch (e) {}
	});
};

window.addEventListener("message", (event) => {
	//! HACK
	console.log("event.origin", event.origin);

	const iframes = Array.from(document.querySelectorAll("iframe"));
	let inframe = iframes.find((e) => e.contentWindow == event.source);
	if (inframe) {
		let message = {};
		message.action = event.data.action;
		message.parameters = { data: {}, source: event.data?.parameters?.source || 0n };
		message.parameters.data[inframe.src] = event.data?.parameters?.data;

		if (message.action == "<signal/join") {
			inframe.useSIGNAL = true;
			const inframeTarget = iframeOrigin(inframe);
			if (inframeTarget) {
				inframe.contentWindow.postMessage(
					MESSAGE.BigIntFix([
						{ action: ">signal/user", parameters: { source: 0n, data: MESSAGE.user } },
						{ action: ">signal/connected", parameters: { source: 0n, data: MESSAGE.user } },
						{ action: ">signal/room", parameters: { source: 0n, data: MESSAGE.$users } }
					]),
					inframeTarget
				);
			}

			let join_message = {};
			join_message.action = "<signal/message";
			join_message.parameters = { data: {}, source: event.data?.parameters?.source || 0n };
			join_message.parameters.data[inframe.src + "###" + ">signal/connected"] = {
				source: MESSAGE.user.id,
				data: MESSAGE.user
			};
			MESSAGE.postToParent(MESSAGE.BigIntFix(join_message));
		} else {
			MESSAGE.postToParent(MESSAGE.BigIntFix(message));
		}
		return;
	}

	if (
		event.data.action == ">signal/message" &&
		Object.keys(event.data.parameters.data).length == 1
	) {
		let keys = Object.keys(event.data.parameters.data)[0];
		let key = keys.split("###")[0];
		let special = keys.split("###").length > 1 ? keys.split("###")[1] : "";
		let upframe = iframes.find((e) => e.src == key);
		if (upframe) {
			let message = {};
			message.action = special || event.data.action;
			message.parameters = {
				source: event.data.parameters.source,
				data: event.data.parameters.data[key]
			};
			debugger;
			const upframeTarget = iframeOrigin(upframe);
			if (upframeTarget) {
				upframe.contentWindow.postMessage(MESSAGE.BigIntFix(message), upframeTarget);
			}
			return;
		}
	}

	if (
		event.data.action == ">signal/room" ||
		event.data.action == ">signal/connected" ||
		event.data.action == ">signal/disconnected" ||
		event.data.action == ">signal/user" ||
		event.data.action == ">signal/kicked"
	) {
		iframes
			.filter((e) => e.useSIGNAL)
			.forEach((e) => {
				const signalTarget = iframeOrigin(e);
				if (signalTarget) {
					e.contentWindow.postMessage(MESSAGE.BigIntFix(event.data), signalTarget);
				}
			});
	}

	if (!isAllowedOrigin(event.origin)) return;

	let data = event.data;
	if (data.action) {
		MESSAGE._events
			.filter((e) => e.type == data.action)
			.map((e) => e.event(data.parameters.data, data.parameters.source));
	}
	try {
		MESSAGE._events
			.filter((e) => e.type == "*")
			.map((e) =>
				e.event({
					type: data.action,
					data: data.parameters.data,
					source: data.parameters.source
				})
			);
	} catch (e) {}
});

MESSAGE.up = function (action, data) {
	const message = MESSAGE.BigIntFix({ action, parameters: data });
	MESSAGE.postToParent(message);
};

document.addEventListener("DOMContentLoaded", function () {
	MESSAGE.up("<signal/join");
});

MESSAGE.on(">signal/user", function (data, source) {
	MESSAGE.id = data.id;
	MESSAGE.user = data;
});

MESSAGE.on(">signal/room", function (data, source) {
	MESSAGE.$users = data;
});

MESSAGE.on("*", function (message) {
	console.log(message);
});