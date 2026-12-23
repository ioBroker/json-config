import React, { Component, type JSX } from 'react';

import { Box, keyframes } from '@mui/material';

import type { JsonConfigContext } from '../../../types';
import { formatStateValue, getValueTrend, type ValueTrend } from '../../stateValue';

/** Fast changing states are not drawn more often */
const UPDATE_INTERVAL = 300;
/** Wait with the subscription as long as the user types an ID */
const TYPING_DELAY = 400;

/** The same arrows and colors as in the object browser of `@iobroker/gui-components` */
const ARROWS = {
    up: 'M12 3L20.5 12.5H15V21H9V12.5H3.5Z',
    down: 'M12 21L20.5 11.5H15V3H9V11.5H3.5Z',
};
const COLORS = {
    light: { up: '#2e7d32', down: '#c62828' },
    dark: { up: '#66bb6a', down: '#ef5350' },
};

/** Without the last key frame the color returns to the normal color of the text */
const colorAnimation = (color: string): ReturnType<typeof keyframes> => keyframes`
    0%, 50% { color: ${color}; }
`;
const VALUE_ANIMATIONS = {
    light: { up: colorAnimation(COLORS.light.up), down: colorAnimation(COLORS.light.down) },
    dark: { up: colorAnimation(COLORS.dark.up), down: colorAnimation(COLORS.dark.down) },
};
const arrowAnimation = (from: string): ReturnType<typeof keyframes> => keyframes`
    0% { opacity: 0; transform: translateY(${from}); }
    12% { opacity: 1; transform: none; }
    80% { opacity: 1; }
    100% { opacity: 0; }
`;
const ARROW_ANIMATIONS = { up: arrowAnimation('45%'), down: arrowAnimation('-45%') };
const ARROW_FADE = keyframes`
    0%, 80% { opacity: 1; }
    100% { opacity: 0; }
`;

interface StateValueProps {
    /** ID of the state */
    id: string;
    /** Number of decimal places */
    digits?: number;
    oContext: JsonConfigContext;
    getObject: (id: string) => Promise<ioBroker.Object | null>;
}

interface StateValueState {
    /** ID of the state the values belong to. After a change of the ID nothing is shown until the new state is loaded */
    id: string;
    /** `null` as long as the state is not loaded or if there is no such state */
    common: ioBroker.StateCommon | null;
    value?: ioBroker.StateValue;
    trend?: ValueTrend;
    /** Number of the change, so the same animation starts again with every change */
    change: number;
}

/** Shows the live value of a state with its unit. The value lights up green if it rises and red if it falls */
export default class StateValue extends Component<StateValueProps, StateValueState> {
    private mounted = false;
    /** ID of the state that is shown now */
    private loadedId = '';
    private loadTimer: ReturnType<typeof setTimeout> | null = null;
    private updateTimer: ReturnType<typeof setTimeout> | null = null;

    constructor(props: StateValueProps) {
        super(props);
        this.state = { id: '', common: null, change: 0 };
    }

    componentDidMount(): void {
        this.mounted = true;
        void this.load();
    }

    componentDidUpdate(prevProps: StateValueProps): void {
        if (prevProps.id !== this.props.id) {
            this.reset();
            this.loadTimer = setTimeout(() => {
                this.loadTimer = null;
                void this.load();
            }, TYPING_DELAY);
        }
    }

    componentWillUnmount(): void {
        this.mounted = false;
        this.reset();
    }

    /** Stop to show the present state */
    private reset(): void {
        this.loadedId = '';
        if (this.loadTimer) {
            clearTimeout(this.loadTimer);
            this.loadTimer = null;
        }
        if (this.updateTimer) {
            clearTimeout(this.updateTimer);
            this.updateTimer = null;
        }
        this.props.oContext.unsubscribeStates?.(this);
    }

    private async load(): Promise<void> {
        const { id, oContext, getObject } = this.props;
        if (!id || id.includes('*') || !oContext.subscribeStates) {
            return;
        }
        // The ID could be changed or the element removed while waiting
        const isCurrent = (): boolean => this.mounted && this.props.id === id;

        let obj: ioBroker.Object | null = null;
        try {
            obj = await getObject(id);
        } catch (e) {
            console.error(`[JsonConfigComponent] Cannot read object ${id}: ${e as Error}`);
        }
        if (!isCurrent() || obj?.type !== 'state') {
            return;
        }
        await oContext.subscribeStates(this, [id], this.onStateChanged);
        if (!isCurrent()) {
            return;
        }
        this.loadedId = id;
        this.setState({ id, common: obj.common, value: this.getValue(), trend: undefined });
    }

    private getValue(): ioBroker.StateValue | undefined {
        return this.props.oContext.getStateValue?.(this.loadedId)?.val;
    }

    private format(value: ioBroker.StateValue | undefined, common: ioBroker.StateCommon | null): string {
        return formatStateValue(value, common || {}, {
            digits: this.props.digits,
            isFloatComma: this.props.oContext.isFloatComma,
        });
    }

    private onStateChanged = (): void => {
        if (!this.loadedId || this.updateTimer) {
            return;
        }
        this.updateTimer = setTimeout(() => {
            this.updateTimer = null;
            const value = this.getValue();
            this.setState(prev => {
                // a change that is not visible because of the rounding does not light up
                const trend =
                    this.format(prev.value, prev.common) === this.format(value, prev.common)
                        ? undefined
                        : getValueTrend(prev.value, value);
                return trend ? { ...prev, value, trend, change: prev.change + 1 } : { ...prev, value };
            });
        }, UPDATE_INTERVAL);
    };

    render(): JSX.Element | null {
        const { common, value, trend, change } = this.state;
        if (!common || this.state.id !== this.props.id) {
            return null;
        }
        const theme = this.props.oContext.themeType === 'dark' ? 'dark' : 'light';
        const direction = trend === 'up' || trend === 'down' ? trend : null;
        // like in the object browser a change without a direction lights up green
        const animation = trend ? VALUE_ANIMATIONS[theme][direction || 'up'] : null;

        return (
            <Box
                key={change}
                component="span"
                sx={{
                    display: 'flex',
                    alignItems: 'baseline',
                    gap: '4px',
                    animation: animation ? `${animation} 2s ease-in-out` : undefined,
                }}
            >
                <span>{this.format(value, common)}</span>
                {common.unit ? <span style={{ opacity: 0.7 }}>{common.unit}</span> : null}
                {direction ? (
                    <Box
                        component="span"
                        aria-hidden="true"
                        sx={{
                            display: 'inline-flex',
                            alignSelf: 'center',
                            width: '0.85em',
                            height: '0.85em',
                            opacity: 0,
                            color: COLORS[theme][direction],
                            animation: `${ARROW_ANIMATIONS[direction]} 3s ease-out forwards`,
                            '@media (prefers-reduced-motion: reduce)': {
                                animationName: `${ARROW_FADE}`,
                            },
                        }}
                    >
                        <svg
                            viewBox="0 0 24 24"
                            width="100%"
                            height="100%"
                            fill="currentColor"
                        >
                            <path d={ARROWS[direction]} />
                        </svg>
                    </Box>
                ) : null}
            </Box>
        );
    }
}
