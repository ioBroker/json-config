/** What changed with the last value: a number went up or down, or any other value changed */
export type ValueTrend = 'up' | 'down' | 'changed';

/** Longer texts (e.g. JSON) are cut */
const MAX_TEXT_LENGTH = 40;

/** Options of `formatStateValue` */
export interface FormatStateValueOptions {
    /** Number of decimal places */
    digits?: number;
    /** Show the numbers with a comma */
    isFloatComma?: boolean;
}

/**
 * Compare two values of a state
 *
 * @param oldValue the value shown before
 * @param newValue the new value
 * @returns `undefined` if the value is the same or if there was no value before
 */
export function getValueTrend(
    oldValue: ioBroker.StateValue | undefined,
    newValue: ioBroker.StateValue | undefined,
): ValueTrend | undefined {
    if (oldValue === newValue || oldValue === undefined || oldValue === null) {
        return undefined;
    }
    if (typeof oldValue === 'number' && typeof newValue === 'number') {
        return newValue > oldValue ? 'up' : newValue < oldValue ? 'down' : undefined;
    }
    return 'changed';
}

/**
 * Get the text of a value, like the object browser shows it
 *
 * @param value value of the state
 * @param common `common` of the state object
 * @param options number format
 */
export function formatStateValue(
    value: ioBroker.StateValue | undefined,
    common: Partial<ioBroker.StateCommon>,
    options: FormatStateValueOptions = {},
): string {
    if (value === undefined || value === null) {
        return '(null)';
    }

    // common.states can be an object, an array or the string `0:off;1:on`
    let states: Record<string, string> | string[] | undefined;
    if (typeof common.states === 'string') {
        states = {};
        for (const pair of common.states.split(';')) {
            const pos = pair.indexOf(':');
            if (pos > 0) {
                states[pair.substring(0, pos).trim()] = pair.substring(pos + 1).trim();
            }
        }
    } else {
        states = common.states;
    }
    const label = (states as Record<string, string> | undefined)?.[value.toString()];
    if (label !== undefined && label !== null) {
        return label.toString();
    }

    if (typeof value === 'number') {
        if (/^(value\.time|date)/.test(common.role || '')) {
            // the time can be in seconds or in milliseconds
            const date = new Date(value > 946_681_200 && value < 946_681_200_000 ? value * 1000 : value);
            if (value && !Number.isNaN(date.getTime())) {
                return date.toLocaleString();
            }
        }
        const text =
            options.digits !== undefined
                ? value.toFixed(options.digits)
                : // remove 4.00000000000000001
                  (Math.round(value * 100_000_000) / 100_000_000).toString();
        return options.isFloatComma ? text.replace('.', ',') : text;
    }

    const text = value.toString();
    return text.length > MAX_TEXT_LENGTH ? `${text.substring(0, MAX_TEXT_LENGTH)}...` : text;
}
