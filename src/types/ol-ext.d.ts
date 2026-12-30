declare module "ol-ext/control/LayerSwitcher";

declare module "ol-ext/control/Legend";

declare module "ol-ext/legend/Legend";

declare module "ol-ext/legend/Item" {
    export default class Item {
        constructor(options?: any);
    }
}

declare module "ol-ext/legend/Image" {
    import Item from "ol-ext/legend/Item";

    export default class LegendImage extends Item {
        constructor(options?: any);
    }
}

declare module "ol-ext/source/IDW" {
    import ImageCanvasSource from "ol/source/ImageCanvas";

    export default class IDWSource extends ImageCanvasSource {
        constructor(options?: any);
    }
}