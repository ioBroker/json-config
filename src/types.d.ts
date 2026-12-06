import type React from 'react';
import type {
    AdminConnection,
    IobTheme,
    ObjectBrowserCustomFilter,
    ObjectBrowserType,
    ThemeType,
    ThemeName,
} from '@iobroker/gui-components';
import type { ConfigGeneric, DeviceManagerPropsProps } from './JsonConfigComponent/ConfigGeneric';
import type { AceEditorComponent } from './JsonConfigComponent/wrapper/Components/Editor';
import type { OsmMapComponent } from './JsonConfigComponent/wrapper/Components/OsmMap';

declare module '@mui/material/Button' {
    interface ButtonPropsColorOverrides {
        grey: true;
    }
}

type CustomCSSProperties = React.CSSProperties;

/**
 * Operating system of the ioBroker host, on which the instance runs.
 * These are the values of the node.js `process.platform`, like in `common.os` of `io-package.json`.
 */
export type ConfigItemOs =
    'aix' | 'android' | 'cygwin' | 'darwin' | 'freebsd' | 'haiku' | 'linux' | 'netbsd' | 'openbsd' | 'sunos' | 'win32';

/** Information about the ioBroker host, on which the configured instance runs */
export interface JsonConfigHostInfo {
    /** Name of the host without `system.host.` prefix, e.g. `iobroker-raspi`. Empty if unknown */
    id: string;
    /** Operating system of the host (`process.platform`), e.g. `linux`. Empty if unknown */
    os: ConfigItemOs | '';
    /** Type of the operating system (`os.type()`), e.g. `Linux`, `Windows_NT`, `Darwin` */
    osType: string;
    /** Architecture of the host (`os.arch()`), e.g. `x64`, `arm64` */
    arch: string;
    /** Release of the operating system (`os.release()`) */
    release: string;
    /** Node.js version of the js-controller, e.g. `22.18.0` */
    nodeVersion: string;
    /** Installed js-controller version, e.g. `7.0.7` */
    controllerVersion: string;
    /**
     * True if the ioBroker runs in a docker container.
     *
     * It is `undefined` if the docker state could not be detected: it is only requested if the configuration
     * uses it (`docker` attribute or `_host.docker`) and it requires a running host.
     */
    docker?: boolean;
    /** Version of the official ioBroker docker image. It is `undefined` for a not official image */
    dockerVersion?: string;
}

export type ConfigItemType =
    | 'accordion'
    | 'alive'
    | 'autocomplete'
    | 'autocompleteSendTo'
    | 'certCollection'
    | 'certificate'
    | 'certificates'
    | 'checkDocker'
    | 'checkLicense'
    | 'checkbox'
    | 'chips'
    | 'color'
    | 'component'
    | 'coordinates'
    | 'credential'
    | 'cron'
    | 'custom'
    | 'datePicker'
    | 'deviceManager'
    | 'diskSelector'
    | 'divider'
    | 'file'
    | 'fileSelector'
    | 'func'
    | 'header'
    | 'iframe'
    | 'iframeSendTo'
    | 'image'
    | 'imageSendTo'
    | 'infoBox'
    | 'instance'
    | 'interface'
    | 'ip'
    | 'jsonEditor'
    | 'language'
    | 'license'
    | 'number'
    | 'oauth2'
    | 'objectId'
    | 'panel'
    | 'password'
    | 'pattern'
    | 'port'
    | 'qrCode'
    | 'qrCodeSendTo'
    | 'room'
    | 'select'
    | 'selectSendTo'
    | 'sendTo'
    | 'sendto'
    | 'setState'
    | 'slider'
    | 'state'
    | 'staticImage'
    | 'staticInfo'
    | 'staticLink'
    | 'staticText'
    | 'table'
    | 'tabs'
    | 'text'
    | 'textSendTo'
    | 'timePicker'
    | 'topic'
    | 'user'
    | 'uuid'
    | 'yamlEditor';

/**
 * Named icons, which are rendered by `ConfigGeneric.getIcon()`. Every name listed here must have an entry in the
 * `NAMED_ICONS` map there - TypeScript enforces that - otherwise it would silently be treated as an image path.
 */
export type ConfigNamedIcon =
    | 'add'
    | 'auth'
    | 'backlight'
    | 'book'
    | 'delete'
    | 'dimmer'
    | 'edit'
    | 'error'
    | 'group'
    | 'help'
    | 'identify'
    | 'info'
    | 'light'
    | 'lines'
    | 'next'
    | 'open'
    | 'pair'
    | 'pause'
    | 'play'
    | 'previous'
    | 'qrcode'
    | 'refresh'
    | 'save'
    | 'search'
    | 'send'
    | 'settings'
    | 'socket'
    | 'stop'
    | 'unpair'
    | 'upload'
    | 'user'
    | 'warning'
    | 'web';

/**
 * A named icon, or a URL / path relative to `./adapter/NAME` / base64 string of an image.
 *
 * `string & {}` instead of a plain `string`: a plain `string` would swallow the literals of `ConfigNamedIcon`, so
 * editors would stop suggesting the icon names. The intersection keeps them as distinct constituents while still
 * accepting any string.
 */
export type ConfigIconType = ConfigNamedIcon | (string & {});

export interface ConfigItemConfirmData {
    condition: string;
    text?: ioBroker.StringOrTranslated;
    title?: ioBroker.StringOrTranslated;
    ok?: ioBroker.StringOrTranslated;
    cancel?: ioBroker.StringOrTranslated;
    type?: 'info' | 'warning' | 'error' | 'none';
    alsoDependsOn?: string[];
}

export interface ConfigItem {
    /** Type of the JSON config item */
    type: ConfigItemType;
    /** Width of the control on "extra small" displays */
    xs?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
    /** Width of the control on "small" displays */
    sm?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
    /** Width of the control on "medium" displays */
    md?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
    /** Width of the control on "large" displays */
    lg?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
    /** Width of the control on "extra large" displays */
    xl?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
    /** If the control should be shown in a new line */
    newLine?: boolean;
    /** Label of the control */
    label?: ioBroker.StringOrTranslated;
    /** @deprecated use label */
    text?: ioBroker.StringOrTranslated;
    /** Formula or false to hide the control: "data.attr === 5" */
    hidden?: string | boolean;
    /** If true and the control is hidden, the place of the control will be still reserved for it */
    hideOnlyControl?: boolean;
    /**
     * Show this element only on the given operating system(s) of the host, on which the instance runs:
     * e.g. `"win32"` or `["linux", "darwin"]`. If the OS cannot be detected, the element will be shown.
     */
    os?: ConfigItemOs | ConfigItemOs[];
    /**
     * Do not show this element on the given operating system(s) of the host, on which the instance runs:
     * e.g. `"win32"` or `["linux", "darwin"]`. If the OS cannot be detected, the element will be shown.
     */
    notOs?: ConfigItemOs | ConfigItemOs[];
    /**
     * Show this element only if the ioBroker runs in a docker container (`true`) or only if it does not
     * run in a docker container (`false`). If the docker state cannot be detected (the host must run for
     * that), the element will be shown.
     */
    docker?: boolean;
    /**
     * Hide this element if at least one of the given adapters is installed, e.g. `["zigbee", "deconz"]`.
     * If the installed adapters cannot be read, the element will be shown.
     */
    hiddenByAdapters?: string[];
    /**
     * Show this element only if at least one of the given adapters is installed, e.g. `["zigbee", "deconz"]`.
     * If the installed adapters cannot be read, the element will be shown.
     */
    showByAdapters?: string[];
    /** JS function to calculate if the control is disabled. You can write "true" too */
    disabled?: string | boolean;
    /**
     * ioBroker states, on which this element depends: `{ "<alias>": "<state ID>" }`.
     *
     * The states are subscribed, and if one of them changes, `hidden`, `disabled`, `label`, `help`, `validator`
     * and `defaultFunc` will be calculated anew. The values are available in all JS functions and in all
     * `${...}` patterns as `_states.<alias>`, and they contain the whole state object (`_states.running?.val`,
     * `_states.running?.ts`, ...). `_states.<alias>` is `null` if the state does not exist.
     *
     * A state ID, that starts with a dot, addresses the own instance: `.info.connection` => `adapter.0.info.connection`.
     * Every other ID is used as it is, so states of other adapters can be used too. `${data.xxx}` patterns
     * are allowed in the ID, wildcards are not.
     *
     * The short array form `["adapter.0.info.connection"]` uses the ID itself as an alias.
     *
     * @example { "running": ".info.running" } together with `disabled: "_states.running?.val === true"`
     */
    dependsOnStates?: Record<string, string> | string[];
    /** Help text of the control */
    help?: ioBroker.StringOrTranslated;
    /** Link that will be opened by clicking on the help text */
    helpLink?: string;
    style?: CustomCSSProperties;
    darkStyle?: CustomCSSProperties;
    validator?: string;
    validatorErrorText?: string;
    validatorNoSaveOnError?: boolean;
    tooltip?: ioBroker.StringOrTranslated;
    default?: boolean | number | string;
    defaultFunc?: string;
    defaultSendTo?: string;
    /** Allow saving of configuration even with an error */
    allowSaveWithError?: boolean;
    data?: string | number | boolean;
    jsonData?: string;
    button?: ioBroker.StringOrTranslated;
    buttonTooltip?: ioBroker.StringOrTranslated;
    buttonTooltipNoTranslation?: boolean;
    placeholder?: ioBroker.StringOrTranslated;
    noTranslation?: boolean;
    onChange?: {
        alsoDependsOn: string[];
        calculateFunc: string;
        ignoreOwnChanges?: boolean;
    };
    doNotSave?: boolean;
    /** If the control should be shown ONLY in the expert mode */
    expertMode?: boolean;
    noMultiEdit?: boolean;
    /**
     * If true, the evaluation of JS functions of this element (`hidden`, `disabled`, `validator`,
     * `defaultFunc`, `onChange.calculateFunc`, `confirm.condition`) is logged to the browser console.
     */
    debug?: boolean;
    confirm?: ConfigItemConfirmData;
    icon?: ConfigIconType;
    width?: string | number;

    // generated from alsoDependsOn
    confirmDependsOn?: ConfigItemIndexed[];
    onChangeDependsOn?: ConfigItemIndexed[];
    hiddenDependsOn?: ConfigItemIndexed[];
    labelDependsOn?: ConfigItemIndexed[];
    helpDependsOn?: ConfigItemIndexed[];
}

interface ConfigItemIndexed extends ConfigItem {
    attr?: string;
}

type ConfigItemTableIndexed = ConfigItemAny & {
    attr?: string;
    /** show filter options in the header of the table */
    filter?: boolean;
    /** show sorting options in the header of the table */
    sort?: boolean;
    /** tooltip in the header of the table */
    title?: string;
};

export interface ConfigItemAlive extends ConfigItem {
    type: 'alive';
    /** check if the instance is alive. If not defined, it will be used current instance. You can use the ` $ {data.number} ` pattern in the text. */
    instance?: string;
    /** the default text is `Instance %s is alive`, where %s will be replaced by `ADAPTER.0`. The translation must exist in i18n files. */
    textAlive?: string;
    /** the default text is `Instance %s is not alive`, where %s will be replaced by `ADAPTER.0`. The translation must exist in i18n files. */
    textNotAlive?: string;
}

export interface ConfigItemSelectOption {
    /** Label of option */
    label: ioBroker.StringOrTranslated;
    /** Value of option */
    value: number | string;
    /** Color of value */
    color?: string;
    /** Formula or boolean value to show or hide the option */
    hidden?: string | boolean;
    /** Show this option only on the given operating system(s) of the host, on which the instance runs */
    os?: ConfigItemOs | ConfigItemOs[];
    /** Do not show this option on the given operating system(s) of the host, on which the instance runs */
    notOs?: ConfigItemOs | ConfigItemOs[];
    /** Show this option only if the ioBroker runs (`true`) or does not run (`false`) in a docker container */
    docker?: boolean;
    /** Hide this option if at least one of the given adapters is installed */
    hiddenByAdapters?: string[];
    /** Show this option only if at least one of the given adapters is installed */
    showByAdapters?: string[];
    /** Description for the value */
    description?: ioBroker.StringOrTranslated;
    /** Icon URL or base64 to display next to the option */
    icon?: string;
    /** Do not translate this option */
    noTranslation?: boolean;
}

export interface ConfigItemPanel extends ConfigItem {
    // eslint-disable-next-line @typescript-eslint/no-redundant-type-constituents
    type: 'panel' | never;
    /** Label of tab */
    label?: ioBroker.StringOrTranslated;
    items: Record<string, ConfigItemAny>;
    /** only possible as not part of tabs */
    collapsable?: boolean;
    /** color of collapsable header `primary` or `secondary` or nothing */
    color?: 'primary' | 'secondary';
    /** CSS Styles in React format (`marginLeft` and not `margin-left`) for the Panel component */
    innerStyle?: CustomCSSProperties;
    /** i18n definitions: true - load from a file, string - name of subdirectory, object - translations */
    i18n?: boolean | string | Record<string, Record<ioBroker.Languages, string>>;
    // If defined, the tab will send a message by initializing to backend with command with string contained in "command"
    command?: string;
    /** Filter states for the custom editor dialog. If true, only states of this adapter instance can be edited. If the string, it is a regex to filter state IDs. */
    statesFilter?: true | string;
}

export interface ConfigItemPattern extends ConfigItem {
    type: 'pattern';
    /** if true - show copy button */
    copyToClipboard?: boolean;
    /** pattern like 'https://${data.ip}:${data.port}' */
    pattern: string;
}

export interface ConfigItemComponent extends ConfigItem {
    type: 'component';
    subType?: string;
    [key: string]: any;
}

export interface ConfigItemChip extends ConfigItem {
    type: 'chips';
    /** if it is defined, so the option will be stored as string with delimiter instead of an array. E.g., by `delimiter=;` you will get `a;b;c` instead of `['a', 'b', 'c']` */
    delimiter?: string;
}

export interface ConfigItemTabs extends ConfigItem {
    type: 'tabs';
    /** Object with panels `{"tab1": {}, "tab2": {}...}` */
    items: Record<string, ConfigItemPanel>;
    /** `bottom`, `end`, `start` or `top`. Only for panels that has `icon` attribute. Default: `start` */
    iconPosition?: 'bottom' | 'end' | 'start' | 'top';
    /** CSS Styles in React format (`marginLeft` and not `margin-left`) for the Mui-Tabs component */
    tabsStyle?: CustomCSSProperties;
    /** i18n definitions: true - load from a file, string - name of subdirectory, object - translations */
    i18n?: boolean | string | Record<string, Record<ioBroker.Languages, string>>;
    // If defined, the tab will send a message by initializing to backend with command "tab" (string contained in "sendTo"). Used in jsonTab.json
    command?: string;
    /** Filter states for the custom editor dialog. If true, only states of this adapter instance can be edited. If the string, it is a regex to filter state IDs. */
    statesFilter?: true | string;
}

export interface ConfigItemText extends ConfigItem {
    type: 'text';
    /** max length of the text in the field */
    maxLength?: number;
    /** @deprecated use maxLength */
    max?: number;
    /** read-only field */
    readOnly?: boolean;
    /** show copy-to-clipboard button, but only if disabled or read-only */
    copyToClipboard?: boolean;
    /** default is true. Set this attribute to `false` if trim is not desired. */
    trim?: boolean;
    /** the default is 1. Set this attribute to `2` or more if you want to have a textarea with more than one row. */
    minRows?: number;
    /** max rows of textarea. Used only if `minRows` > 1. */
    maxRows?: number;
    /** if true, the clear button will not be shown */
    noClearButton?: boolean;
    /** if true, the text will be validated as JSON */
    validateJson?: boolean;
    /** if true, the JSON will be validated only if the value is not empty */
    allowEmpty?: boolean;
    /** the value is time in ms or a string. Used only with readOnly flag */
    time?: boolean;
    /**
     * The value is an i18n key. With `readOnly` the key is stored and shown translated.
     * Without `readOnly` the key in `default` is translated once, when the default is written into the configuration,
     * and from then on it is a normal text.
     */
    translate?: boolean;
}

export interface ConfigItemColor extends ConfigItem {
    type: 'color';
    /** if true, the clear button will not be shown */
    noClearButton?: boolean;
}

export interface ConfigItemCheckbox extends ConfigItem {
    type: 'checkbox';
    /** Same as disabled */
    readOnly?: boolean;
}

export interface ConfigItemNumber extends ConfigItem {
    type: 'number';
    min?: number;
    max?: number;
    step?: number;
    readOnly?: boolean;
    /** Unit */
    unit?: string;
}

export interface ConfigItemOAuth2 extends ConfigItem {
    type: 'oauth2';
    saveTokenIn?: string; // default is `oauth2Tokens`
    // eslint-disable-next-line @typescript-eslint/no-redundant-type-constituents
    identifier: 'spotify' | 'google' | 'dropbox' | 'microsoft' | string;
    scope?: string; // optional scopes divided by space, e.g. `user-read-private user-read-email`
    ownClientId?: string; // Optional. User can provide their own Client ID, and this is an attribut name where the client ID must be stored
    ownClientSecret?: string; // Optional. User can provide their own Client secret, and this is an attribut name where the client secret must be stored
    refreshLabel?: ioBroker.StringOrTranslated; // label for the refresh button
}

export interface ConfigItemQrCode extends ConfigItem {
    type: 'qrCode';
    /** Data to show in the QR code */
    data: string;
    /** Size of the QR code */
    size?: number;
    /** Foreground color */
    fgColor?: string;
    /** Background color */
    bgColor?: string;
    /** QR code level */
    level?: 'L' | 'M' | 'Q' | 'H';
}

export interface ConfigItemQrCodeSendTo extends Omit<ConfigItem, 'data'> {
    type: 'qrCodeSendTo';
    command?: string;
    alsoDependsOn?: string[];
    data?: Record<string, any>;
    sendFirstByClick?: boolean | ioBroker.StringOrTranslated;
    /** Size of the QR code */
    size?: number;
    /** Foreground color */
    fgColor?: string;
    /** Background color */
    bgColor?: string;
    /** QR code level */
    level?: 'L' | 'M' | 'Q' | 'H';
    /** Instance where to send the request to. Overrides the value of `oContext.instance` */
    instance?: string;
}

export interface ConfigItemPassword extends ConfigItem {
    type: 'password';
    /** repeat password must be compared with password */
    repeat?: boolean;
    /** true if allow viewing the password by toggling the view button (only for a new password while entering) */
    visible?: boolean;
    /** The read-only flag. Visible is automatically true if readOnly is true */
    readOnly?: boolean;
    /** max length of the text in the field */
    maxLength?: number;
    /** @deprecated use maxLength */
    max?: number;
}

export interface ConfigItemObjectId extends ConfigItem {
    type: 'objectId';
    /** Desired type: `channel`, `device`, ... (has only `state` by default). It is plural, because `type` is already occupied. */
    // eslint-disable-next-line @typescript-eslint/no-redundant-type-constituents
    types?: ObjectBrowserType | ObjectBrowserType[];
    /** Show only this root object and its children */
    root?: string;
    /**
     * Cannot be used together with `type` settings. It is an object and not a JSON string. Examples
     *  - `{common: {custom: true}}` - show only objects with some custom settings
     *  - `{common: {custom: 'sql.0'}}` - show only objects with sql.0 custom settings (only of the specific instance)
     *  - `{common: {custom: '_dataSources'}}` - show only objects of adapters `influxdb` or `sql` or `history`
     *  - `{common: {custom: 'adapterName.'}}` - show only objects of custom settings of a specific adapter (all instances)
     *  - `{type: 'channel'}` - show only channels
     *  - `{type: ['channel', 'device']}` - show only channels and devices
     *  - `{common: {type: 'number'}` - show only states of type 'number
     *  - `{common: {type: ['number', 'string']}` - show only states of type 'number and string
     *  - `{common: {role: 'switch'}` - show only states with roles starting from switch
     *  - `{common: {role: ['switch', 'button']}` - show only states with roles starting from `switch` and `button`
     */
    customFilter?: ObjectBrowserCustomFilter;
    /** some predefined search filters */
    filters?: {
        id?: string;
        name?: string;
        room?: string[];
        func?: string[];
        role?: string[];
        type?: string[];
        custom?: string[];
    };
    /** Cannot be used together with `type` settings. It is a function that will be called for every object and must return true or false. Example: `obj.common.type === 'number'` */
    filterFunc?: (obj: ioBroker.Object) => boolean;
    /** Special case to fill another field, when the ID is selected. Example "common.name=>name,common.color=>color(X)" - fills the field name and color with object name and colors. The color will be overwritten with the new value event when it is not empty */
    fillOnSelect?: string;
}

export interface ConfigItemSlider extends ConfigItem {
    type: 'slider';
    min?: number;
    max?: number;
    step?: number;
    /** Unit of slider */
    unit?: string;
}

export interface ConfigItemTopic extends ConfigItem {
    type: 'topic';
    /** max length of the text in the field */
    maxLength?: number;
    /** @deprecated use maxLength */
    max?: number;
}

export interface ConfigItemIP extends ConfigItem {
    type: 'ip';
    listenOnAllPorts?: boolean;
    onlyIp4?: boolean;
    onlyIp6?: boolean;
    noInternal?: boolean;
}

export interface ConfigItemUser extends ConfigItem {
    type: 'user';
    /** without "system.user." */
    short?: boolean;
}

export interface ConfigItemStaticDivider extends ConfigItem {
    type: 'divider';
    // eslint-disable-next-line @typescript-eslint/no-redundant-type-constituents
    color?: 'primary' | 'secondary' | string;
    height?: string | number;
}

export interface ConfigItemStaticHeader extends ConfigItem {
    type: 'header';
    size?: 1 | 2 | 3 | 4 | 5;
    text: ioBroker.StringOrTranslated;
    noTranslation?: boolean;
}

export interface ConfigItemStaticImage extends ConfigItem {
    type: 'staticImage';
    /** name of picture (from admin directory) */
    src: string;
    /** optional HTTP link */
    href?: string;
    /** It will be shown small image 100px, and by click on it the dialog will be opened with bigger image */
    showInDialog?: boolean;
    /** If showInDialog, the label for the button */
    showInDialogButtonLabel?: ioBroker.StringOrTranslated;
    /** If showInDialog, the size of small image (default 100px) */
    showInDialogSmallSize?: number;
}

export interface ConfigItemStaticText extends Omit<ConfigItem, 'button'> {
    type: 'staticText';
    /** multi-language text */
    text: ioBroker.StringOrTranslated;
    /** @deprecated use text */
    label?: ioBroker.StringOrTranslated;
    /** link. Link could be dynamic like `#tab-objects/customs/${data.parentId} */
    href?: string;
    /** target of the link: _self, _blank or window name. For relative links the default is _self and for absolute - _blank */
    target?: string;
    /** If the GUI should be closed after a link was opened (only if the target is equal to '_self') */
    close?: boolean;
    /** show a link as a button */
    button?: boolean;
    /** type of button (`outlined`, `contained`, `text`) */
    variant?: 'contained' | 'outlined' | 'text';
    /** color of button (e.g. `primary`) */
    color?: 'primary' | 'secondary' | 'grey';
    /** if icon should be shown: `auth`, `send`, `web`, `warning`, `error`, `info`, `search`, `book`, `help`, `upload`. You can use `base64` icons (it starts with `data:image/svg+xml;base64,...`) or `jpg/png` images (ends with `.png`) . (Request via issue if you need more icons) */
    icon?: ConfigIconType;
    /** styles for the button */
    controlStyle?: CustomCSSProperties;
    /** Show text as HTML, text or pretty-printed JSON */
    format?: 'text' | 'html' | 'json';
}

export interface ConfigItemStaticInfo extends Omit<ConfigItem, 'data'> {
    type: 'staticInfo';
    /** multi-language text or value */
    data: ioBroker.StringOrTranslated | number | boolean;
    /** Base64 icon */
    labelIcon?: string;
    /** Unit */
    unit?: ioBroker.StringOrTranslated;
    /** Normally, the title and value are shown on the left and right of the line. With this flag, the value will appear just after the label*/
    narrow?: boolean;
    /** Add to the label the colon at the end if not exist in the label */
    addColon?: boolean;
    /** Value should blink when updated (true or color) */
    blinkOnUpdate?: boolean | string;
    /** Value should blink continuously (true or color) */
    blink?: boolean | string;
    /** Show a copy-to-clipboard button for value */
    copyToClipboard?: boolean;
    /** Label style */
    styleLabel?: CustomCSSProperties;
    /** Value style */
    styleValue?: CustomCSSProperties;
    /** Unit style */
    styleUnit?: CustomCSSProperties;
    /** Font size */
    size?: number | 'small' | 'normal' | 'large';
    /** Highlight line on mouse over */
    highlight?: boolean;
    /** Show boolean values as a checkbox */
    booleanAsCheckbox?: boolean;
    /** Show string values as HTML */
    html?: boolean;
}

export interface ConfigItemInfoBox extends ConfigItem {
    type: 'infoBox';
    /** multi-language text */
    text: ioBroker.StringOrTranslated;
    /** multi-language title */
    title?: ioBroker.StringOrTranslated;
    /** The type determines the color and symbol */
    boxType?: 'warning' | 'info' | 'error' | 'ok';
    /** If the box is closeable */
    closeable?: boolean;
    /** Use together with `closeable: true`. If the box is closed or not. In this case, it will be controlled from outside */
    closed?: boolean;
    /** Icon position */
    iconPosition?: 'top' | 'middle';
}

export interface ConfigItemRoom extends ConfigItem {
    type: 'room';
    short?: boolean;
    allowDeactivate?: boolean;
}

export interface ConfigItemFunc extends ConfigItem {
    type: 'func';
    short?: boolean;
    allowDeactivate?: boolean;
}

export interface ConfigItemSelect extends ConfigItem {
    type: 'select';
    /**
     * `[{label: {en: "option 1"}, value: 1}, ...]` or
     * `[{"items": [{"label": "Val1", "value": 1}, {"label": "Val2", value: "2}], "name": "group1"}, {"items": [{"label": "Val3", "value": 3}, {"label": "Val4", value: "4}], "name": "group2"}, {"label": "Val5", "value": 5}]`
     */
    options: (
        | ConfigItemSelectOption
        | {
              items: ConfigItemSelectOption[];
              label: ioBroker.StringOrTranslated;
              value?: number | string;
              color?: string;
              hidden?: string | boolean;
              /** Show this group only on the given operating system(s) of the host, on which the instance runs */
              os?: ConfigItemOs | ConfigItemOs[];
              /** Do not show this group on the given operating system(s) of the host, on which the instance runs */
              notOs?: ConfigItemOs | ConfigItemOs[];
              /** Show this group only if the ioBroker runs (`true`) or does not run (`false`) in a docker container */
              docker?: boolean;
              /** Hide this group if at least one of the given adapters is installed */
              hiddenByAdapters?: string[];
              /** Show this group only if at least one of the given adapters is installed */
              showByAdapters?: string[];
              description?: ioBroker.StringOrTranslated;
              noTranslation?: boolean;
              icon?: string;
          }
    )[];
    format?: 'dropdown' | 'radio';
    /** If radio buttons shown horizontally */
    horizontal?: boolean;
    attr?: string;
    /** If multiple selection is possible. In this case, the value will be an array */
    multiple?: boolean;
    /** show an item even if no label was found for it (by multiple), default=`true` */
    showAllValues?: boolean;
}

export interface ConfigItemAutocomplete extends ConfigItem {
    type: 'autocomplete';
    options: (string | ConfigItemSelectOption)[];
    freeSolo?: boolean;
}

export interface ConfigItemSetState extends ConfigItem {
    type: 'setState';
    /** `system.adapter.myAdapter.%INSTANCE%.test`, you can use the placeholder `%INSTANCE%` to replace it with the current instance name */
    id: string;
    /** false (default false) */
    ack?: boolean;
    /** '${data.myText}_test' or number. Type will be detected automatically from the state type and converting done too */
    val: ioBroker.StateValue;
    /** Alert, which will be shown by pressing the button */
    okText?: ioBroker.StringOrTranslated;
    variant?: 'contained' | 'outlined';
    color?: 'primary' | 'secondary' | 'grey';
    /** Error translations */
    error?: { [error: string]: ioBroker.StringOrTranslated };
}

export interface ConfigItemAutocompleteSendTo extends Omit<ConfigItem, 'data'> {
    type: 'autocompleteSendTo';
    command?: string;
    jsonData?: string;
    options?: (string | ConfigItemSelectOption)[];
    data?: Record<string, any>;
    freeSolo?: boolean;
    /** max length of the text in the field */
    maxLength?: number;
    /** @deprecated use maxLength */
    max?: number;
    alsoDependsOn?: string[];
    /** Instance where to send the request to. Overrides the value of `oContext.instance` */
    instance?: string;
}

export interface ConfigItemAccordion extends ConfigItem {
    type: 'accordion';
    /** Title shown on the accordion */
    titleAttr?: string;
    /**
     * Attribute of a checkbox item of `items`, which is shown as a checkbox in the header of every section (e.g. "enabled")
     * instead of in the section itself. Its label is the tooltip of the checkbox.
     */
    titleCheckbox?: string;
    /** If delete or add disabled, If noDelete is false, add, delete and move up/down should work */
    noDelete?: boolean;
    /** If the clone button should be shown. If true, the clone button will be shown. If attribute name, this name will be unique. */
    clone?: boolean | string;
    /** Items of accordion */
    items: ConfigItemIndexed[];
}

export interface ConfigItemDivider extends ConfigItem {
    type: 'divider';
    // eslint-disable-next-line @typescript-eslint/no-redundant-type-constituents
    color?: 'primary' | 'secondary' | string;
    height?: string | number;
}

export interface ConfigItemHeader extends ConfigItem {
    type: 'header';
    text?: ioBroker.StringOrTranslated;
    size?: 1 | 2 | 3 | 4 | 5 | 6;
}

export interface ConfigItemCoordinates extends ConfigItem {
    type: 'coordinates';
    /** divider between latitude and longitude. Default "," (Used if longitudeName and latitudeName are not defined) */
    divider?: string;
    /** init field with current coordinates if empty */
    autoInit?: boolean;
    /** if defined, the longitude will be stored in this attribute, divider will be ignored */
    longitudeName?: string;
    /** if defined, the latitude will be stored in this attribute, divider will be ignored */
    latitudeName?: string;
    /** if defined, the checkbox with "Use system settings" will be shown and latitude, longitude will be read from system.config, a boolean will be saved to the given name */
    useSystemName?: string;
    /** max length of the text in the field */
    maxLength?: number;
    /** @deprecated use maxLength */
    max?: number;
    /** Show the position on an OpenStreetMap under the fields. A click on the map or dragging the marker sets the position. The host must provide the map (`OsmMap`), else only a link to openstreetmap.org is shown */
    map?: boolean;
    /** Height of the map in pixels. Default 300 */
    mapHeight?: number;
    /** Zoom level the map starts with (1 - the whole world, 18 - a house). Default 13 */
    mapZoom?: number;
    /** Colors of the map: `standard` - as on openstreetmap.org (default), `dark` - darkened, `grey` - grey tones, `auto` - darkened only in a dark theme */
    mapStyle?: 'standard' | 'dark' | 'grey' | 'auto';
    /** Only show the position: the fields cannot be edited, the buttons are hidden and the map does not change the position */
    readOnly?: boolean;
}

export interface ConfigItemCustom extends ConfigItem {
    type: 'custom';
    /** location of Widget, like "custom/customComponents.js". Not used with `webComponent` */
    url?: string;
    /**
     * Manifest file of a web component (`@iobroker/web-components`), like "webcomponents/my-editor.json".
     * Resolved like `url`: relative to the admin folder of the adapter, from the root of the server with `./`,
     * or an absolute URL. If set, `url`, `name`, `i18n` and `guiApi` are not used.
     */
    webComponent?: string;
    /**
     * `webComponent` only: the values of the settings of its manifest. The defaults of the manifest fill the rest.
     * A string with `${data.xxx}` takes the value from the configuration.
     */
    settings?: Record<string, string | number | boolean>;
    /** `webComponent` only: height of the element - a number in px or a CSS length. `size.height` of the manifest if not set */
    height?: number | string;
    /**
     * @deprecated Ignored since GUI API generation 2 - such components are always built as ES
     * modules. Still accepted so existing configurations stay valid, and can be removed.
     */
    bundlerType?: 'module';
    /** Component name, like "ConfigCustomBackItUpSet/Components/AdapterExist". Not used with `webComponent` */
    name?: string;
    /**
     * Generation of the GUI API this component was built against.
     *
     * `2` means it uses `@iobroker/gui-components` (React 19 / MUI 9). Omitted or `1` means it was
     * built against the legacy `@iobroker/adapter-react-v5` (React 18 / MUI 6). A component that
     * declares an older generation than the admin provides is not loaded at all, because the shared
     * React/MUI singletons it was built against no longer exist.
     */
    guiApi?: number;
    /** i18n. Not used with `webComponent` */
    i18n?: boolean | Record<string, string>;
    /** custom properties */
    custom?: { [prop: string]: any };
}

export interface ConfigItemDatePicker extends ConfigItem {
    type: 'datePicker';
    /** max length of the text in the field */
    maxLength?: number;
    /** @deprecated use maxLength */
    max?: number;
}

export interface ConfigItemDeviceManager extends ConfigItem {
    type: 'deviceManager';
    smallCards?: boolean;
}

export interface ConfigItemLanguage extends ConfigItem {
    type: 'language';
    system?: boolean;
    changeGuiLanguage?: boolean;
}

export interface ConfigItemPort extends ConfigItem {
    type: 'port';
    min?: number;
    max?: number;
    readOnly?: boolean;
}

export interface ConfigItemIFrame extends ConfigItem {
    type: 'iframe';
    /* If URL is defined, the data attribute will be ignored. For static URLs */
    url?: string;
    sandbox?: string;
    allowFullscreen?: boolean;
    frameBorder?: number | string;
    /** if true, the iframe will be loaded only when it becomes visible */
    lazyLoad?: 'lazy' | 'eager';
    /** if true, the iframe will be reloaded every time it becomes visible */
    reloadOnShow?: boolean;
    /** CSS Styles in React format (`marginLeft` and not `margin-left`) for the IFrame component */
    innerStyle?: CustomCSSProperties;
}

export interface ConfigItemIFrameSendTo extends Omit<ConfigItemIFrame, 'data' | 'url' | 'type'> {
    type: 'iframeSendTo';
    command?: string;
    alsoDependsOn?: string[];
    data?: Record<string, any>;
    /** Instance where to send the request to. Overrides the value of `oContext.instance` */
    instance?: string;
}

export interface ConfigItemImageSendTo extends Omit<ConfigItem, 'data'> {
    type: 'imageSendTo';
    command?: string;
    alsoDependsOn?: string[];
    height?: number | string;
    data?: Record<string, any>;
    sendFirstByClick?: boolean | ioBroker.StringOrTranslated;
    /** Instance where to send the request to. Overrides the value of `oContext.instance` */
    instance?: string;
}

export interface ConfigItemSendTo extends Omit<ConfigItem, 'data'> {
    /** `sendto` is a backwards compatible alias of `sendTo` */
    type: 'sendTo' | 'sendto';
    command?: string;
    jsonData?: string;
    data?: Record<string, any>;
    /** Translations for possible result codes. E.g. `{"RESULT_OK": "Operation successful"}`. The translation must exist in i18n files. */
    result?: Record<string, ioBroker.StringOrTranslated>;
    /** Translations for possible error codes. E.g. `{"ERR_NO_OBJECT": "Object not found"}`. The translation must exist in i18n files. */
    error?: Record<string, ioBroker.StringOrTranslated>;
    variant?: 'contained' | 'outlined';
    openUrl?: boolean;
    reloadBrowser?: boolean;
    window?: string;
    icon?: ConfigIconType;
    useNative?: boolean;
    showProcess?: boolean;
    timeout?: number;
    onLoaded?: boolean;
    color?: 'primary' | 'secondary';
    /** button tooltip */
    title?: ioBroker.StringOrTranslated;
    alsoDependsOn?: string[];
    container?: 'text' | 'div' | 'html';
    copyToClipboard?: boolean;
    /** Styles for the button itself */
    controlStyle?: CustomCSSProperties;
    /** Instance where to send the request to. Overrides the value of `oContext.instance` */
    instance?: string;
}

export interface ConfigItemState extends ConfigItem {
    type: 'state';
    /** Describes which object ID should be taken for the controlling. The ID is without `ADAPTER.I.` prefix */
    oid: string;
    /** The `oid` is absolute and no need to add `ADAPTER.I` or `system.adapter.ADAPTER.I.` to oid */
    foreign?: boolean;
    /** If true, the state will be taken from `system.adapter.ADAPTER.I` and not from `ADAPTER.I` */
    system?: boolean;
    /** How the value of the state should be shown */
    control?: 'text' | 'html' | 'input' | 'slider' | 'select' | 'button' | 'switch' | 'number';
    /** If true, the state will be shown as switch, select, button, slider or text input. Used only if no control property is defined */
    controlled?: boolean;
    /** Add a unit to the value */
    unit?: string;
    /** this text will be shown if the value is true */
    trueText?: ioBroker.StringOrTranslated;
    /** Style of the text if the value is true */
    trueTextStyle?: CustomCSSProperties;
    /** this text will be shown if the value is false or if the control is a "button" */
    falseText?: ioBroker.StringOrTranslated;
    /** Style of the text if the value is false or if the control is a "button" */
    falseTextStyle?: CustomCSSProperties;
    /** This image will be shown if the value is true */
    trueImage?: string;
    /** This image will be shown if the value is false or if the control is a "button" */
    falseImage?: string;
    /** Minimum value for control type slider or number */
    min?: number;
    /** Maximum value for control type slider or number */
    max?: number;
    /** Step value for control type slider or number */
    step?: number;
    /** delay in ms for slider or number */
    controlDelay?: number;
    /** Variant of button */
    variant?: 'contained' | 'outlined' | 'text';
    /** Defines if the control is read-only. Applied only to 'input', 'slider', 'select', 'button', 'switch', 'number' */
    readOnly?: boolean;
    /** Base64 icon */
    labelIcon?: string;
    /** Normally, the title and value are shown on the left and right of the line. With this flag, the value will appear just after the label*/
    narrow?: boolean;
    /** Add to the label the colon at the end if not exist in the label */
    addColon?: boolean;
    /** Value should blink when updated (true or color) */
    blinkOnUpdate?: boolean | string;
    /** Font size */
    size?: number | 'small' | 'normal' | 'large';
    /** Optional value that will be sent for the button */
    buttonValue?: ioBroker.StateValue;
    /** Show the SET button. The value in this case will be sent only when the button is pressed. You can define the text of the button. The default text is "Set" */
    showEnterButton?: boolean | ioBroker.StringOrTranslated;
    /** The value in this case will be sent only when the "Enter" button is pressed. It can be combined with `showEnterButton` */
    setOnEnterKey?: boolean;
    /** Options for `select`. If not defiled, the `common.states` in the object must exist. */
    options?: (string | ConfigItemSelectOption)[];
    /** Number of decimal places to display for numeric values in text/html mode */
    digits?: number;
    /**
     * Write the value as acknowledged. A control writes a command by default (`false`), so that the
     * adapter reacts to it.
     */
    ack?: boolean;
    /** Highlight line on mouse over */
    highlight?: boolean;
}

export interface ConfigItemTextSendTo extends Omit<ConfigItem, 'data'> {
    type: 'textSendTo';
    container?: 'text' | 'div';
    /** if true - show copy-to-clipboard button */
    copyToClipboard?: boolean;
    /** by change of which attributes, the command must be resent */
    alsoDependsOn?: string[];
    /** sendTo command */
    command?: string;
    /** string - `{"subject1": "${data.subject}", "options1": {"host": "${data.host}"}}`. This data will be sent to the backend */
    jsonData?: string;
    /** object - `{"subject1": 1, "data": "static"}`. You can specify jsonData or data, but not both. This data will be sent to the backend if jsonData is not defined. */
    data?: Record<string, any>;
    /** Instance where to send the request to. Overrides the value of `oContext.instance` */
    instance?: string;
}

export interface ConfigItemSelectSendTo extends Omit<ConfigItem, 'data'> {
    type: 'selectSendTo';
    /** allow manual editing. Without a drop-down menu (if the instance is offline). Default `true`. */
    manual?: boolean;
    /** Multiple choice select */
    multiple?: boolean;
    /** show an item even if no label was found for it (by multiple), default=`true` */
    showAllValues?: boolean;
    /** if true, the clear button will not be shown */
    noClearButton?: boolean;
    /** sendTo command */
    command?: string;
    /** string - `{"subject1": "${data.subject}", "options1": {"host": "${data.host}"}}`. This data will be sent to the backend */
    jsonData?: string;
    /** object - `{"subject1": 1, "data": "static"}`. You can specify jsonData or data, but not both. This data will be sent to the backend if jsonData is not defined. */
    data?: Record<string, any>;
    /** by change of which attributes, the command must be resent */
    alsoDependsOn?: string[];
    /** Instance where to send the request to. Overrides the value of `oContext.instance` */
    instance?: string;
}

export interface ConfigItemTable extends ConfigItem {
    type: 'table';
    items?: ConfigItemTableIndexed[];
    /** Define the name of the attribute of the item which should be shown as a title of the item in cards mode. */
    titleAttribute?: string;
    /** If delete or add disabled, If noDelete is false, add, delete and move up/down should work */
    noDelete?: boolean;
    /** Show the move up/down buttons even if `noDelete` is true, so the rows can be reordered but not added or deleted */
    allowReorder?: boolean;
    /** @deprecated don't use */
    objKeyName?: string;
    /** @deprecated don't use */
    objValueName?: string;
    /** If add allowed even if a filter is set */
    allowAddByFilter?: boolean;
    /** The number of lines from which the second adding button at the bottom of the table will be shown. Default 5 */
    showSecondAddAt?: number;
    /** Show the first plus button on top of the first column and not on the left. */
    showFirstAddOnTop?: boolean;
    /** If the clone button should be shown. If true, the clone button will be shown. If attribute name, this name will be unique. */
    clone?: boolean | string;
    /** If export button should be shown. Export as a csv file. */
    export?: boolean;
    /** If import button should be shown. Import from csv file. */
    import?: boolean;
    /** Show table in compact mode */
    compact?: boolean;
    /** Specify the 'attr' name of columns which need to be unique */
    uniqueColumns?: string[];
    /** These items will be encrypted before saving with a simple (not SHA) encryption method */
    encryptedAttributes?: string[];
    /** Breakpoint that will be rendered as cards */
    useCardFor?: ('xs' | 'sm' | 'md' | 'lg' | 'xl')[];
}

export interface ConfigItemTimePicker extends ConfigItem {
    type: 'timePicker';
    /** format passed to the date picker defaults to `HH:mm:ss` */
    format?: string;
    views?: ('hours' | 'minutes' | 'seconds')[];
    /** Represent the available time steps for each view. Defaults to `{ hours: 1, minutes: 5, seconds: 5 }` */
    timeSteps?: { hours?: number; minutes?: number; seconds?: number };
    /** @deprecated use timeSteps */
    timesteps?: { hours?: number; minutes?: number; seconds?: number };
    /**  `fullDate` or `HH:mm:ss`. Defaults to full date for backward compatibility reasons */
    returnFormat?: string;
}

export interface ConfigItemCertCollection extends ConfigItem {
    type: 'certCollection';
    leCollectionName?: string;
}

export interface ConfigItemCRON extends ConfigItem {
    type: 'cron';
    /** show CRON with "minutes", "seconds" and so on */
    complex?: boolean;
    /** show simple CRON settings */
    simple?: boolean;
}

export interface ConfigItemCertificateSelect extends ConfigItem {
    type: 'certificate';
}

export interface ConfigItemCredentialSelect extends ConfigItem {
    type: 'credential';
    /** Show only credentials of this type, e.g. 'email', 'cloud', 'ai', 'aws', 'azure' or 'custom'. If not defined, all credentials are listed. */
    credentialType?: 'email' | 'cloud' | 'ai' | 'aws' | 'azure' | 'custom';
    /** Do not allow creation of credentials, just selection */
    disableCreation?: boolean;
}

export interface ConfigItemLicense extends ConfigItem {
    type: 'license';
    /** array of paragraphs with texts, which will be shown each as a separate paragraph */
    texts?: string[];
    /** URL to the license file (e.g. https://raw.githubusercontent.com/ioBroker/ioBroker.docs/master/LICENSE) */
    licenseUrl?: string;
    /** Title of the license dialog */
    title?: string;
    /** Text of the agreed button */
    agreeText?: string;
    /** If defined, the checkbox with the given name will be shown. If checked, the agreed button will be enabled. */
    checkBox?: string;
}

export interface ConfigItemCertificates extends ConfigItem {
    type: 'certificates';
    leCollectionName?: string;
    certPublicName?: string;
    certPrivateName?: string;
    certChainedName?: string;
}

export interface ConfigItemCheckLicense extends ConfigItem {
    type: 'checkLicense';
    /** Check UUID */
    uuid?: boolean;
    /** Check version */
    version?: boolean;
    variant?: 'text' | 'outlined' | 'contained';
    color?: 'primary' | 'secondary';
}

export interface ConfigItemCheckDocker extends ConfigItem {
    type: 'checkDocker';
    /** Hide the version of docker */
    hideVersion?: boolean;
    /** Show only the state of Docker, without the checkbox, e.g. if Docker is chosen with another control */
    noCheckbox?: boolean;
}

export interface ConfigItemUUID extends ConfigItem {
    type: 'uuid';
}

export interface ConfigItemJsonEditor extends ConfigItem {
    type: 'jsonEditor';
    /** if false, the text will be not validated as JSON */
    validateJson?: boolean;
    /** if true, the JSON will be validated only if the value is not empty */
    allowEmpty?: boolean;
    /** Allow JSON5 format. Default is disabled */
    json5?: boolean;
    /** Do not allow saving the value if error in JSON or JSON5 */
    doNotApplyWithError?: boolean;
    /** Open the editor in read-only mode - editor can be opened but content cannot be modified */
    readOnly?: boolean;
}

export interface ConfigItemYamlEditor extends ConfigItem {
    type: 'yamlEditor';
    /** if false, the text will be not validated as YAML */
    validateYaml?: boolean;
    /** if true, the YAML will be validated only if the value is not empty */
    allowEmpty?: boolean;
    /** Do not allow saving the value if error in YAML */
    doNotApplyWithError?: boolean;
    /** Open the editor in read-only mode - editor can be opened but content cannot be modified */
    readOnly?: boolean;
}

export interface ConfigItemInterface extends ConfigItem {
    type: 'interface';
    /** do not show loopback interface (127.0.0.1) */
    ignoreLoopback?: boolean;
    /** do not show internal interfaces (normally it is 127.0.0.1 too) */
    ignoreInternal?: boolean;
}

export interface ConfigItemImageUpload extends ConfigItem {
    type: 'image';
    /** the name of a file is the structure name. In the below example `login-bg.png` is the file name for `writeFile("myAdapter.INSTANCE", "login-bg.png")` */
    filename?: string;
    /** HTML accept attribute, like `{ 'image/**': [], 'application/pdf': ['.pdf'] }`, default `{ 'image/*': [] }` */
    accept?: Record<string, string[]>;
    /** maximal size of a file to upload */
    maxSize?: number;
    /** if true, the image will be saved as data-url in attribute, elsewise as binary in file storage */
    base64?: boolean;
    /** if true, allow the user to crop the image */
    crop?: boolean;
}

export interface ConfigItemInstanceSelect extends ConfigItem {
    type: 'instance';
    /** name of adapter. With the special name `_dataSources` you can get all adapters with the flag `common.getHistory`. */
    adapter?: string;
    /** optional list of adapters that should be shown. If not defined, all adapters will be shown. Only active if the ` adapter ` attribute is not defined. */
    adapters?: string[];
    /** if true. The additional option "deactivate" is shown */
    allowDeactivate?: boolean;
    /** if true. Only enabled instances will be shown */
    onlyEnabled?: boolean;
    /** value will look like `system.adapter.ADAPTER.0` and not `ADAPTER.0` */
    long?: boolean;
    /** value will look like `0` and not `ADAPTER.0` */
    short?: boolean;
    /** Add to the options "all" option with value `*` */
    all?: boolean;
}

export interface ConfigItemFile extends ConfigItem {
    type: 'file';
    /** if a user can manually enter the file name and not only through a select dialog */
    disableEdit?: boolean;
    /** limit selection to one specific object of type `meta` and the following path (not mandatory) */
    limitPath?: string;
    /** like `['png', 'svg', 'bmp', 'jpg', 'jpeg', 'gif']` */
    filterFiles?: string[];
    /** allowed upload of files */
    allowUpload?: boolean;
    /** allowed download of files (default true) */
    allowDownload?: boolean;
    /** allowed creation of folders */
    allowCreateFolder?: boolean;
    /** allowed tile view (default true) */
    allowView?: boolean;
    /** show toolbar (default true) */
    showToolbar?: boolean;
    /** user can select only folders (e.g., for the uploading path) */
    selectOnlyFolders?: boolean;
    /** trim the filename */
    trim?: boolean;
    /** max length of the file name */
    maxLength?: number;
    /** @deprecated use maxLength */
    max?: number;
}

export interface ConfigItemFileSelector extends ConfigItem {
    type: 'fileSelector';
    /** File extension pattern. Allowed `**\/*.ext` to show all files from subfolders too, `*.ext` to show from the root folder or `folderName\/*.ext` to show all files in subfolder `folderName`. Default `**\/*.*`. Several patterns are separated by `|`, e.g. `ttsVoices\/*.onnx|ttsVoices\/*.json`. */
    pattern: string;
    /** Allow uploading several files at once. The selected value stays one file. */
    multipleUpload?: boolean;
    /** type of files: `audio`, `image`, `text` */
    fileTypes?: 'audio' | 'image' | 'text';
    /** Object ID of the type `meta`. You can use special placeholder `%INSTANCE%`: like `myAdapter.%INSTANCE%.files` */
    objectID?: string;
    /** path, where the uploaded files will be stored. Like `folderName`. If not defined, no upload field will be shown. To upload in the root, set this field to `/`. */
    upload?: string;
    /** Show the refresh button near the select. */
    refresh?: boolean;
    /** max file size (default 2MB) */
    maxSize?: number;
    /** show folder name even if all files in the same folder */
    withFolder?: boolean;
    /** Allow deletion of files */
    delete?: boolean;
    /** Do not show `none` option */
    noNone?: boolean;
    /** Do not show the size of files */
    noSize?: boolean;
}

/**
 * Selects a file or a folder on the disk of the host where the instance runs, and stores its absolute path.
 *
 * The host lists the folders with the rights of the user ioBroker runs as: what this user may not read is not shown.
 * Needs a js-controller that supports the feature `CONTROLLER_READ_DISK_DIR`, and a user with the permission for
 * `cmdExec` (administrators). Otherwise the path can only be typed.
 */
export interface ConfigItemDiskSelector extends ConfigItem {
    type: 'diskSelector';
    /** What to select: `file` (default) or `folder` */
    mode?: 'file' | 'folder';
    /**
     * Folder above which nothing can be selected: an absolute path on the host. It may start with `%DATA_DIR%`
     * (`iobroker-data`), `%INSTANCE_DATA_DIR%` (`iobroker-data/<adapter>.<instance>`), `%IOBROKER_DIR%` (e.g.
     * `/opt/iobroker`) or `%HOME%` (home of the user ioBroker runs as), and `%INSTANCE%` is replaced with the number of
     * the instance. Default: the whole disk
     */
    root?: string;
    /** Patterns of the files to show, e.g. `*.pem` or `*.pem;*.crt` (case-insensitive). Only in the `file` mode */
    pattern?: string;
    /** Show the files and folders whose names start with a dot */
    showHidden?: boolean;
    /** The path can only be selected in the dialog, not typed. Default: `true` if `root` is set, else `false` */
    disableEdit?: boolean;
    /**
     * What the adapter does with the selected path, the host decides with it what may be selected (js-controller 8.0):
     * `read` (default) everything listed; `write` a writable folder or file outside the installation of ioBroker
     * (except the data directories of this instance) and the folders of the operating system, e.g. for recordings,
     * backups or temporary files; `execute` a program, e.g. ffmpeg (only these files are listed)
     */
    access?: 'read' | 'write' | 'execute';
}

export type ConfigItemAny =
    | ConfigItemAlive
    | ConfigItemAutocomplete
    | ConfigItemAutocompleteSendTo
    | ConfigItemPanel
    | ConfigItemTabs
    | ConfigItemText
    | ConfigItemNumber
    | ConfigItemOAuth2
    | ConfigItemColor
    | ConfigItemCheckbox
    | ConfigItemSlider
    | ConfigItemIP
    | ConfigItemInfoBox
    | ConfigItemUser
    | ConfigItemRoom
    | ConfigItemFunc
    | ConfigItemSelect
    | ConfigItemAccordion
    | ConfigItemCoordinates
    | ConfigItemDivider
    | ConfigItemHeader
    | ConfigItemCustom
    | ConfigItemDatePicker
    | ConfigItemDeviceManager
    | ConfigItemLanguage
    | ConfigItemPort
    | ConfigItemSendTo
    | ConfigItemState
    | ConfigItemTable
    | ConfigItemTimePicker
    | ConfigItemTextSendTo
    | ConfigItemSelectSendTo
    | ConfigItemCertCollection
    | ConfigItemCertificateSelect
    | ConfigItemCertificates
    | ConfigItemCredentialSelect
    | ConfigItemUUID
    | ConfigItemCheckDocker
    | ConfigItemCheckLicense
    | ConfigItemPattern
    | ConfigItemChip
    | ConfigItemCRON
    | ConfigItemComponent
    | ConfigItemFile
    | ConfigItemFileSelector
    | ConfigItemDiskSelector
    | ConfigItemIFrame
    | ConfigItemIFrameSendTo
    | ConfigItemImageSendTo
    | ConfigItemInstanceSelect
    | ConfigItemImageUpload
    | ConfigItemInterface
    | ConfigItemJsonEditor
    | ConfigItemYamlEditor
    | ConfigItemLicense
    | ConfigItemPassword
    | ConfigItemSetState
    | ConfigItemStaticDivider
    | ConfigItemStaticHeader
    | ConfigItemStaticInfo
    | ConfigItemStaticImage
    | ConfigItemStaticText
    | ConfigItemTopic
    | ConfigItemObjectId
    | ConfigItemQrCode
    | ConfigItemQrCodeSendTo;

export type JsonConfigContext = {
    adapterName: string;
    dateFormat: string;
    forceUpdate: (attr: string | string[], data: any) => void;
    instance: number;
    isFloatComma: boolean;
    socket: AdminConnection;
    systemConfig: ioBroker.SystemConfigCommon;
    theme: IobTheme;
    themeType: ThemeType;
    _themeName: ThemeName;

    DeviceManager?: React.FC<DeviceManagerPropsProps>;
    /** Code editor of the host, see `AceEditorComponent`. Without it the editors are text areas. */
    AceEditor?: AceEditorComponent;
    /** Map of the host for `coordinates` with `map: true`, see `OsmMapComponent`. Without it only a link to openstreetmap.org is shown. */
    OsmMap?: OsmMapComponent;
    changeLanguage?: () => void;
    customs?: Record<string, typeof ConfigGeneric>;
    embedded?: boolean;
    imagePrefix?: string;
    instanceObj?: ioBroker.InstanceObject;
    /** If true, this field edits multiple data points at once and thus contains an array, should not be saved if not changed */
    multiEdit?: boolean;
    /** Backend request to refresh data */
    onBackEndCommand?: (command?: BackEndCommand) => void;
    onCommandRunning: (commandRunning: boolean) => void;
    onValueChange?: (attr: string, value: any, saveConfig: boolean) => void;
    registerOnForceUpdate?: (attr: string, cb?: (data: any) => void) => void;
    getCachedObject?: (id: string) => Promise<ioBroker.Object | null>;
    /**
     * Subscribe an element (`owner`) on the given state IDs (see the `dependsOnStates` attribute).
     * It replaces the IDs, this element was subscribed to before, and it is resolved as soon as the
     * values of all these states are known.
     */
    subscribeStates?: (owner: object, ids: string[], onChange: () => void) => Promise<void>;
    /** Unsubscribe an element from all states, it was subscribed to */
    unsubscribeStates?: (owner: object) => void;
    /** Last known value of a subscribed state. `undefined` - not read yet, `null` - the state does not exist */
    getStateValue?: (id: string) => ioBroker.State | null | undefined;
    /** Information about the host, on which the configured instance runs */
    hostInfo?: JsonConfigHostInfo;
    /**
     * Names of the installed adapters, e.g. `["admin", "zigbee"]`. Used for the `hiddenByAdapters` and
     * `showByAdapters` attributes. It is only read if the configuration uses them, and it is `undefined` if
     * the adapters could not be read.
     */
    installedAdapters?: string[];
};

// Notification GUI

export type BackEndCommandType = 'nop' | 'refresh' | 'link' | 'message';

export interface BackEndCommandGeneric {
    command: BackEndCommandType;
    /** New GUI schema */
    schema?: ConfigItemPanel | ConfigItemTabs;
    /** New GUI data */
    data?: Record<string, any>;
    refresh?: boolean;
}

export interface BackEndCommandNoOperation extends BackEndCommandGeneric {
    command: 'nop';
}

export interface BackEndCommandRefresh extends BackEndCommandGeneric {
    command: 'refresh';
    /** If refresh the GUI */
    fullRefresh?: boolean;
}

export interface BackEndCommandOpenLink extends BackEndCommandGeneric {
    command: 'link';
    /** Link url. Could be relative ('#blabla') or absolute ('https://blabla') */
    url: string;
    /** Target of the link. Default is `_self` for relative and '_blank' for absolute links */
    // eslint-disable-next-line @typescript-eslint/no-redundant-type-constituents
    target?: '_self' | '_blank' | string;
    /** If GUI should be closed after the link was opened (Only for target='_self') */
    close?: boolean;
}

export interface BackEndCommandMessage extends BackEndCommandGeneric {
    command: 'message';
    /** Message text */
    message: ioBroker.StringOrTranslated;
    /** If GUI should be closed after the message shown */
    close?: boolean;
    /** Type of message. Default is 'popup' */
    variant: 'popup' | 'dialog';
}

export type BackEndCommand = BackEndCommandMessage | BackEndCommandOpenLink | BackEndCommandRefresh;
