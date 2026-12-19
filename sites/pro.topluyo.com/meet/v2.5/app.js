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
		return false; // URL olarak parse edilemeyen origin'e guvenme (fail-closed)
	}
}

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
			inframe.contentWindow.postMessage(
				MESSAGE.BigIntFix([
					{ action: ">signal/user", parameters: { source: 0n, data: MESSAGE.user } },
					{ action: ">signal/connected", parameters: { source: 0n, data: MESSAGE.user } },
					{ action: ">signal/room", parameters: { source: 0n, data: MESSAGE.$users } }
				]),
				"*"
			);

			let join_message = {};
			join_message.action = "<signal/message";
			join_message.parameters = { data: {}, source: event.data?.parameters?.source || 0n };
			join_message.parameters.data[inframe.src + "###" + ">signal/connected"] = {
				source: MESSAGE.user.id,
				data: MESSAGE.user
			};
			window.parent.postMessage(MESSAGE.BigIntFix(join_message), "*");
		} else {
			window.parent.postMessage(MESSAGE.BigIntFix(message), "*");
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
			upframe.contentWindow.postMessage(MESSAGE.BigIntFix(message), "*");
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
				e.contentWindow.postMessage(MESSAGE.BigIntFix(event.data), "*");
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
	const targets = [
		MY_HOST_NAME,
		"https://topluyo.com",
		"https://alfa.topluyo.com",
		"https://app.topluyo.com"
	];

	// Tekrarlayan hedef varsa tekilleştir
	[...new Set(targets)].forEach((targetOrigin) => {
		try {
			window.parent.postMessage(message, targetOrigin);
		} catch (e) {}
	});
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