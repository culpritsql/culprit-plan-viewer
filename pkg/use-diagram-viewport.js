import { useCallback, useEffect, useLayoutEffect, useRef, useState, } from "react";
const MIN_FIT = 0.45;
const MIN_ZOOM = 0.25;
const MAX_ZOOM = 1.8;
const ZOOM_STEP = 0.15;
const WHEEL_SENSITIVITY = 0.0025;
const DRAG_THRESHOLD_PX = 5;
function boundedZoom(value) {
    return Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, value));
}
function usePointerPan() {
    const [isPanning, setIsPanning] = useState(false);
    const origin = useRef(null);
    const dragged = useRef(false);
    function begin(event) {
        if (event.button !== 0 || origin.current)
            return;
        dragged.current = false;
        origin.current = {
            pointer: event.pointerId,
            x: event.clientX,
            y: event.clientY,
            left: event.currentTarget.scrollLeft,
            top: event.currentTarget.scrollTop,
        };
    }
    function move(event) {
        const start = origin.current;
        if (!start || start.pointer !== event.pointerId)
            return;
        const dx = event.clientX - start.x;
        const dy = event.clientY - start.y;
        if (!dragged.current) {
            if (Math.hypot(dx, dy) <= DRAG_THRESHOLD_PX)
                return;
            dragged.current = true;
            setIsPanning(true);
        }
        event.currentTarget.scrollLeft = start.left - dx;
        event.currentTarget.scrollTop = start.top - dy;
    }
    function end(event) {
        if (origin.current?.pointer !== event.pointerId)
            return;
        origin.current = null;
        setIsPanning(false);
    }
    // A drag may synthesize a click. A new pointer press or keyboard activation owns its own selection.
    function suppressDragClick(event) {
        if (!dragged.current || event.detail === 0)
            return;
        dragged.current = false;
        event.stopPropagation();
        event.preventDefault();
    }
    return {
        isPanning,
        gestures: {
            onPointerDown: begin, onPointerMove: move, onPointerUp: end,
            onPointerCancel: end, onPointerLeave: end, onClickCapture: suppressDragClick,
        },
    };
}
function useWheelZoom(scroller, zoomRef, setZoom) {
    useEffect(() => {
        const el = scroller.current;
        if (!el)
            return;
        let frame;
        function wheel(event) {
            if (!el || !(event.ctrlKey || event.metaKey))
                return;
            event.preventDefault();
            const old = zoomRef.current;
            const next = boundedZoom(+(old * Math.exp(-event.deltaY * WHEEL_SENSITIVITY)).toFixed(3));
            if (next === old)
                return;
            const rect = el.getBoundingClientRect();
            const x = event.clientX - rect.left;
            const y = event.clientY - rect.top;
            const worldX = (el.scrollLeft + x) / old;
            const worldY = (el.scrollTop + y) / old;
            setZoom(next);
            if (frame !== undefined)
                cancelAnimationFrame(frame);
            frame = requestAnimationFrame(() => {
                el.scrollLeft = Math.max(0, worldX * next - x);
                el.scrollTop = Math.max(0, worldY * next - y);
            });
        }
        el.addEventListener("wheel", wheel, { passive: false });
        return () => {
            el.removeEventListener("wheel", wheel);
            if (frame !== undefined)
                cancelAnimationFrame(frame);
        };
    }, [scroller, zoomRef, setZoom]);
}
function useViewportBounds(scroller, zoom, width, height) {
    const [bounds, setBounds] = useState({ left: 0, top: 0, clientW: 0, clientH: 0 });
    useEffect(() => {
        const element = scroller.current;
        if (!element)
            return;
        const update = () => setBounds({
            left: element.scrollLeft, top: element.scrollTop, clientW: element.clientWidth, clientH: element.clientHeight,
        });
        update();
        element.addEventListener("scroll", update, { passive: true });
        const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(update) : null;
        observer?.observe(element);
        return () => {
            element.removeEventListener("scroll", update);
            observer?.disconnect();
        };
    }, [scroller, zoom, width, height]);
    return bounds;
}
function useRevealSelection(scroller, selected, zoom) {
    useLayoutEffect(() => {
        const canvas = scroller.current;
        const card = canvas?.querySelector(`[data-node="${selected}"]`);
        if (!canvas || !card)
            return;
        const box = canvas.getBoundingClientRect();
        const item = card.getBoundingClientRect();
        if (item.top < box.top || item.bottom > box.bottom)
            canvas.scrollTop += item.top - box.top - (box.height - item.height) / 2;
        if (item.left < box.left || item.right > box.right)
            canvas.scrollLeft += item.left - box.left - (box.width - item.width) / 2;
    }, [scroller, selected, zoom]);
}
function zoomKeys(event, zoomBy, fit) {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey)
        return;
    if (event.target.closest("input, textarea, select, [contenteditable=true]"))
        return;
    switch (event.key) {
        case "+":
        case "=":
            zoomBy(1);
            break;
        case "-":
            zoomBy(-1);
            break;
        case "0":
            fit();
            break;
        default: return;
    }
    event.preventDefault();
}
export function useDiagramViewport({ width, height, selected, initialZoom, zoom: controlled, onZoomChange }) {
    const scroller = useRef(null);
    const [ownZoom, setOwnZoom] = useState(initialZoom ?? 1);
    const zoom = controlled ?? ownZoom;
    const zoomRef = useRef(zoom);
    useLayoutEffect(() => { zoomRef.current = zoom; }, [zoom]);
    const setZoom = useCallback((value) => {
        const next = boundedZoom(value);
        setOwnZoom(next);
        onZoomChange?.(next);
    }, [onZoomChange]);
    const fit = useCallback(() => {
        const box = scroller.current?.getBoundingClientRect();
        if (box?.width)
            setZoom(Math.max(MIN_FIT, Math.min(1, (box.width - 8) / width)));
    }, [width, setZoom]);
    const fitted = useRef(initialZoom != null || controlled != null);
    useLayoutEffect(() => {
        if (fitted.current)
            return;
        fitted.current = true;
        fit();
    }, [fit]);
    useWheelZoom(scroller, zoomRef, setZoom);
    useRevealSelection(scroller, selected, zoom);
    const viewport = useViewportBounds(scroller, zoom, width, height);
    const zoomBy = (direction) => setZoom(+(zoom + direction * ZOOM_STEP).toFixed(2));
    const controls = { zoom, zoomBy, fit, reset: () => setZoom(1) };
    const onKeyDown = (event) => zoomKeys(event, zoomBy, fit);
    const pan = usePointerPan();
    return { scroller, controls, onKeyDown, viewport, ...pan };
}
