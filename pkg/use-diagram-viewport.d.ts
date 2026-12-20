import { type KeyboardEvent, type MouseEvent, type PointerEvent, type RefObject } from "react";
type ZoomBy = (direction: 1 | -1) => void;
type ViewportOptions = {
    width: number;
    height: number;
    selected: number;
    initialZoom?: number;
    zoom?: number;
    onZoomChange?: (zoom: number) => void;
};
export declare function useDiagramViewport({ width, height, selected, initialZoom, zoom: controlled, onZoomChange }: ViewportOptions): {
    isPanning: boolean;
    gestures: {
        onPointerDown: (event: PointerEvent<HTMLDivElement>) => void;
        onPointerMove: (event: PointerEvent<HTMLDivElement>) => void;
        onPointerUp: (event: PointerEvent<HTMLDivElement>) => void;
        onPointerCancel: (event: PointerEvent<HTMLDivElement>) => void;
        onPointerLeave: (event: PointerEvent<HTMLDivElement>) => void;
        onClickCapture: (event: MouseEvent<HTMLDivElement>) => void;
    };
    scroller: RefObject<HTMLDivElement | null>;
    controls: {
        zoom: number;
        zoomBy: ZoomBy;
        fit: () => void;
        reset: () => void;
    };
    onKeyDown: (event: KeyboardEvent) => void;
    viewport: {
        left: number;
        top: number;
        clientW: number;
        clientH: number;
    };
};
export type ZoomControlsProps = ReturnType<typeof useDiagramViewport>["controls"];
export {};
