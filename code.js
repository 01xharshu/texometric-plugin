"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
figma.showUI(__html__, { width: 340, height: 440, themeColors: true });
figma.ui.onmessage = (msg) => __awaiter(void 0, void 0, void 0, function* () {
    if (msg.type === 'apply-iso') {
        const selection = figma.currentPage.selection;
        if (selection.length === 0) {
            figma.notify("Please select at least one layer.");
            return;
        }
        if (msg.direction === 'clear') {
            for (const node of selection) {
                if (node.type === 'TEXT_PATH') {
                    const font = node.fontName !== figma.mixed ? node.fontName : { family: "Inter", style: "Regular" };
                    yield figma.loadFontAsync(font);
                    const textNode = figma.createText();
                    if (node.characters) {
                        textNode.characters = node.characters;
                    }
                    if (node.fontName !== figma.mixed)
                        textNode.fontName = node.fontName;
                    if (node.fontSize !== figma.mixed)
                        textNode.fontSize = node.fontSize;
                    if (node.fills !== figma.mixed)
                        textNode.fills = node.fills;
                    textNode.x = node.x;
                    textNode.y = node.y;
                    const parent = node.parent;
                    if (parent) {
                        parent.appendChild(textNode);
                    }
                    node.remove();
                }
                else if ("relativeTransform" in node) {
                    const tx = node.relativeTransform[0][2];
                    const ty = node.relativeTransform[1][2];
                    node.relativeTransform = [
                        [1, 0, tx],
                        [0, 1, ty]
                    ];
                }
            }
            figma.notify("Cleared orientation");
            return;
        }
        if (['circle', 'arch', 'bowl', 'wave', 'vertical', 'slant', 'zigzag', 'spiral', 'square', 'triangle'].indexOf(msg.direction) !== -1) {
            for (const node of selection) {
                if (node.type === 'TEXT') {
                    // Await font loading
                    const font = node.fontName !== figma.mixed ? node.fontName : { family: "Inter", style: "Regular" };
                    yield figma.loadFontAsync(font);
                    let svg = '';
                    const w = node.width;
                    let r = Math.max(50, w / Math.PI / 2);
                    if (msg.direction === 'circle') {
                        svg = `<svg width="${r * 2}" height="${r * 2}"><circle cx="${r}" cy="${r}" r="${r}" fill="none" stroke="black"/></svg>`;
                    }
                    else if (msg.direction === 'arch') {
                        r = Math.max(50, w / Math.PI);
                        svg = `<svg width="${r * 2}" height="${r}"><path d="M 0 ${r} A ${r} ${r} 0 0 1 ${r * 2} ${r}" fill="none" stroke="black"/></svg>`;
                    }
                    else if (msg.direction === 'bowl') {
                        r = Math.max(50, w / Math.PI);
                        svg = `<svg width="${r * 2}" height="${r}"><path d="M 0 0 A ${r} ${r} 0 0 0 ${r * 2} 0" fill="none" stroke="black"/></svg>`;
                    }
                    else if (msg.direction === 'wave') {
                        svg = `<svg width="${w}" height="100"><path d="M 0 50 C ${w / 4} 0, ${3 * w / 4} 100, ${w} 50" fill="none" stroke="black"/></svg>`;
                    }
                    else if (msg.direction === 'vertical') {
                        svg = `<svg width="10" height="${w}"><path d="M 5 0 L 5 ${w}" fill="none" stroke="black"/></svg>`;
                    }
                    else if (msg.direction === 'slant') {
                        svg = `<svg width="${w}" height="${w / 2}"><path d="M 0 ${w / 2} L ${w} 0" fill="none" stroke="black"/></svg>`;
                    }
                    else if (msg.direction === 'zigzag') {
                        let path = `M 0 30`;
                        const segments = 6;
                        const segW = w / segments;
                        for (let i = 1; i <= segments; i++) {
                            path += ` L ${i * segW} ${i % 2 === 0 ? 30 : 0}`;
                        }
                        svg = `<svg width="${w}" height="30"><path d="${path}" fill="none" stroke="black"/></svg>`;
                    }
                    else if (msg.direction === 'spiral') {
                        const b = Math.max(3, w * 0.015);
                        const thetaMax = Math.sqrt(2 * w / b);
                        const cx = (b * thetaMax) + 10;
                        let path = `M ${cx} ${cx}`;
                        for (let theta = 0.5; theta <= thetaMax + 0.5; theta += 0.2) {
                            const rCurve = b * theta;
                            const x = cx + rCurve * Math.cos(theta);
                            const y = cx + rCurve * Math.sin(theta);
                            path += ` L ${x} ${y}`;
                        }
                        svg = `<svg width="${cx * 2}" height="${cx * 2}"><path d="${path}" fill="none" stroke="black"/></svg>`;
                    }
                    else if (msg.direction === 'square') {
                        const s = Math.max(30, w / 4);
                        svg = `<svg width="${s}" height="${s}"><path d="M 0 0 L ${s} 0 L ${s} ${s} L 0 ${s} Z" fill="none" stroke="black"/></svg>`;
                    }
                    else if (msg.direction === 'triangle') {
                        const s = Math.max(40, w / 3);
                        const h = s * 0.866;
                        svg = `<svg width="${s}" height="${h}"><path d="M ${s / 2} 0 L ${s} ${h} L 0 ${h} Z" fill="none" stroke="black"/></svg>`;
                    }
                    const frame = figma.createNodeFromSvg(svg);
                    const vector = frame.children[0];
                    const textPath = figma.createTextPath(vector, 0, 0);
                    // Copy properties
                    if (node.characters) {
                        textPath.characters = node.characters;
                    }
                    if (node.fontName !== figma.mixed)
                        textPath.fontName = node.fontName;
                    if (node.fontSize !== figma.mixed)
                        textPath.fontSize = node.fontSize;
                    if (node.fills !== figma.mixed)
                        textPath.fills = node.fills;
                    textPath.x = node.x;
                    textPath.y = node.y;
                    // Add to same parent and remove original
                    const parent = node.parent;
                    if (parent) {
                        parent.appendChild(textPath);
                    }
                    frame.remove();
                    node.remove();
                }
                else {
                    figma.notify(`${msg.direction} orientation only works on text layers.`);
                }
            }
            figma.notify(`Applied ${msg.direction} text path`);
            return;
        }
        const rad = (deg) => deg * Math.PI / 180;
        const multiply = (m1, m2) => {
            return [
                [m1[0][0] * m2[0][0] + m1[0][1] * m2[1][0], m1[0][0] * m2[0][1] + m1[0][1] * m2[1][1]],
                [m1[1][0] * m2[0][0] + m1[1][1] * m2[1][0], m1[1][0] * m2[0][1] + m1[1][1] * m2[1][1]]
            ];
        };
        const scaleY = (s) => [[1, 0], [0, s]];
        const skewX = (d) => [[1, Math.tan(rad(d))], [0, 1]];
        const rot = (d) => [[Math.cos(rad(d)), -Math.sin(rad(d))], [Math.sin(rad(d)), Math.cos(rad(d))]];
        let m = [[1, 0], [0, 1]];
        if (msg.direction === 'top') {
            m = scaleY(0.86062);
            m = multiply(skewX(30), m);
            m = multiply(rot(-30), m);
        }
        else if (msg.direction === 'left') {
            m = scaleY(0.86062);
            m = multiply(skewX(-30), m);
            m = multiply(rot(-30), m);
        }
        else if (msg.direction === 'right') {
            m = scaleY(0.86062);
            m = multiply(skewX(30), m);
            m = multiply(rot(30), m);
        }
        for (const node of selection) {
            if (!("relativeTransform" in node))
                continue;
            const tx = node.relativeTransform[0][2];
            const ty = node.relativeTransform[1][2];
            const newTransform = [
                [m[0][0], m[0][1], tx],
                [m[1][0], m[1][1], ty]
            ];
            node.relativeTransform = newTransform;
        }
        figma.notify(`Applied ${msg.direction} isometric projection`);
    }
});
