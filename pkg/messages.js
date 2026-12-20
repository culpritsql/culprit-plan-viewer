import { Fragment as _Fragment, jsx as _jsx } from "react/jsx-runtime";
import { Fragment } from "react";
import { CARDINAL_LANGUAGES, CARDINAL_RULES, DEFAULT_LOCALE, DEFAULT_MESSAGES, } from "./defaults.js";
/** Mark a catalog key stored in a definition for later translation by the active viewer. */
export function key(id) {
    return id;
}
function pluralRuleIndex(code) {
    let tag = code;
    for (;;) {
        const idx = CARDINAL_LANGUAGES[tag];
        if (idx !== undefined)
            return idx;
        const dash = tag.lastIndexOf("-");
        if (dash < 0)
            return undefined;
        tag = tag.slice(0, dash);
    }
}
function pluralOperands(num) {
    const [mantissa = "", exponent = "0"] = String(num).split("e");
    const whole = mantissa.includes(".") ? mantissa.indexOf(".") : mantissa.length;
    const rawDigits = mantissa.replace(".", "");
    const decimal = whole + Number(exponent);
    const length = Math.max(0, rawDigits.length - decimal);
    const fraction = length === 0 ? 0 : Number(rawDigits.slice(Math.max(0, decimal)));
    return { n: num, i: Math.floor(num), v: length, w: length, f: fraction, t: fraction, c: 0, e: 0 };
}
function cardinalCategory(num, code) {
    const idx = pluralRuleIndex(code);
    if (idx === undefined || !Number.isFinite(num))
        return "other";
    const values = pluralOperands(Math.abs(num));
    const matches = ([operand, modulus, negate, ranges]) => {
        const value = modulus ? values[operand] % modulus : values[operand];
        return (Number.isInteger(value) && ranges.some(([start, end]) => value >= start && value <= end)) !== negate;
    };
    return CARDINAL_RULES[idx]?.find(([, alternatives]) => alternatives.some((terms) => terms.every(matches)))?.[0] ?? "other";
}
const parsedMessages = new Map();
function parseMessage(message) {
    let i = 0;
    const skipSpace = () => {
        while (i < message.length && /\s/.test(message[i]))
            i++;
    };
    const word = () => {
        skipSpace();
        const start = i;
        while (i < message.length && /[A-Za-z0-9_=.-]/.test(message[i]))
            i++;
        return message.slice(start, i);
    };
    const readNodes = (inPlural, nested) => {
        const out = [];
        let text = "";
        const flush = () => {
            if (text)
                out.push({ kind: "text", text });
            text = "";
        };
        while (i < message.length) {
            const c = message[i];
            if (c === "}") {
                if (nested)
                    break;
                text += c;
                i++;
                continue;
            }
            if (c === "#" && inPlural) {
                flush();
                out.push({ kind: "pound" });
                i++;
                continue;
            }
            if (c !== "{") {
                text += c;
                i++;
                continue;
            }
            flush();
            i++;
            const name = word();
            skipSpace();
            if (message[i] === "}") {
                i++;
                out.push({ kind: "arg", name });
                continue;
            }
            i++;
            const kind = word();
            skipSpace();
            i++;
            const cases = {};
            while (i < message.length) {
                skipSpace();
                if (message[i] === "}") {
                    i++;
                    break;
                }
                const caseKey = word();
                skipSpace();
                if (message[i] === "{")
                    i++;
                cases[caseKey] = readNodes(kind === "plural", true);
                if (message[i] === "}")
                    i++;
            }
            out.push({ kind: kind === "plural" ? "plural" : "select", name, cases });
        }
        flush();
        return out;
    };
    return readNodes(false, false);
}
function formatNumber(n, loc) {
    if (!Number.isFinite(n))
        return String(n);
    const neg = n < 0;
    const [whole, fraction = ""] = Math.abs(n).toFixed(2).replace(/0+$/, "").replace(/\.$/, "").split(".");
    const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, loc.group);
    return `${neg ? "-" : ""}${grouped}${fraction ? loc.decimal + fraction : ""}`;
}
function renderMessage(nodes, args, loc, pound) {
    let out = "";
    for (const n of nodes) {
        switch (n.kind) {
            case "text":
                out += n.text;
                break;
            case "pound":
                out += pound === null ? "#" : formatNumber(pound, loc);
                break;
            case "arg": {
                const v = args[n.name];
                out += v === undefined ? `{${n.name}}` : typeof v === "number" ? formatNumber(v, loc) : v;
                break;
            }
            case "plural": {
                const v = Number(args[n.name]);
                const chosen = n.cases[`=${v}`] ?? n.cases[cardinalCategory(v, loc.plural)] ?? n.cases.other ?? [];
                out += renderMessage(chosen, args, loc, v);
                break;
            }
            case "select": {
                const v = String(args[n.name] ?? "");
                out += renderMessage(n.cases[v] ?? n.cases.other ?? [], args, loc, pound);
                break;
            }
        }
    }
    return out;
}
export function englishMessage(key, args = {}) {
    const msg = DEFAULT_MESSAGES[key];
    if (typeof msg !== "string")
        return key;
    let nodes = parsedMessages.get(msg);
    if (!nodes) {
        nodes = parseMessage(msg);
        parsedMessages.set(msg, nodes);
    }
    return renderMessage(nodes, args, DEFAULT_LOCALE, null);
}
const SLOT_MARK = "\u0001";
const SLOT_RE = new RegExp(`${SLOT_MARK}(\\d+)${SLOT_MARK}`);
function slot(i) {
    return `${SLOT_MARK}${i}${SLOT_MARK}`;
}
function withElements(message, elements) {
    const parts = message.split(SLOT_RE);
    return (_jsx(_Fragment, { children: parts.map((part, i) => (i % 2 === 0 ? part : _jsx(Fragment, { children: elements[Number(part)] }, i))) }));
}
export function translatedElements(t, key, args, elements) {
    const names = Object.keys(elements);
    const slots = Object.fromEntries(names.map((name, i) => [name, slot(i)]));
    return withElements(t(key, { ...args, ...slots }), names.map((name) => elements[name]));
}
