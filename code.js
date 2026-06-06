"use strict";
figma.showUI(__html__, { width: 300, height: 200, themeColors: true });
figma.ui.onmessage = msg => {
    if (msg.type === 'apply-iso') {
        const selection = figma.currentPage.selection;
        if (selection.length === 0) {
            figma.notify("Please select at least one layer.");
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
        // SSR30 standard values
        if (msg.direction === 'top') {
            // Scale 86.062%, Shear X 30, Rotate -30
            m = scaleY(0.86062);
            m = multiply(skewX(30), m);
            m = multiply(rot(-30), m);
        }
        else if (msg.direction === 'left') {
            // Scale 86.062%, Shear X -30, Rotate -30
            m = scaleY(0.86062);
            m = multiply(skewX(-30), m);
            m = multiply(rot(-30), m);
        }
        else if (msg.direction === 'right') {
            // Scale 86.062%, Shear X 30, Rotate 30
            m = scaleY(0.86062);
            m = multiply(skewX(30), m);
            m = multiply(rot(30), m);
        }
        for (const node of selection) {
            // Get the existing transform's translation so we don't move the object
            const tx = "relativeTransform" in node ? node.relativeTransform[0][2] : 0;
            const ty = "relativeTransform" in node ? node.relativeTransform[1][2] : 0;
            const newTransform = [
                [m[0][0], m[0][1], tx],
                [m[1][0], m[1][1], ty]
            ];
            if ("relativeTransform" in node) {
                node.relativeTransform = newTransform;
            }
        }
        figma.notify(`Applied ${msg.direction} isometric projection`);
    }
};
