import React, { type JSX } from 'react';

import { Autocomplete, TextField, CircularProgress, InputAdornment } from '@mui/material';

import { I18n } from '@iobroker/gui-components';

import type { ConfigItemAutocompleteSendTo, ConfigItemSelectOption } from '../types';
import ConfigGeneric, { type ConfigGenericProps } from './ConfigGeneric';
import type { ConfigAutocompleteState } from './ConfigAutocomplete';

interface ConfigAutocompleteSendToProps extends ConfigGenericProps {
    schema: ConfigItemAutocompleteSendTo;
}

interface ConfigAutocompleteSendToState extends ConfigAutocompleteState {
    loading?: boolean;
}

export default class ConfigAutocompleteSendTo extends ConfigGeneric<
    ConfigAutocompleteSendToProps,
    ConfigAutocompleteSendToState
> {
    private initialized = false;

    /** The field was shown without a running instance: only the stored value and the options of the schema */
    private initializedOffline = false;

    private localContext: string | undefined;

    async askInstance(): Promise<void> {
        const value = ConfigGeneric.getValue(this.props.data, this.props.attr);
        const selectOptions: ConfigItemSelectOption[] = this.props.schema.options
            ? this.props.schema.options.map((item: ConfigItemSelectOption | string) =>
                  typeof item === 'string' ? { label: item, value: item } : JSON.parse(JSON.stringify(item)),
              )
            : [];

        if (this.props.alive) {
            let data: Record<string, any> | undefined | null = this.props.schema.data;
            if (data === undefined && this.props.schema.jsonData) {
                const dataStr: string = await this.getPatternAsync(this.props.schema.jsonData, null, true);
                try {
                    if (typeof dataStr === 'string') {
                        data = JSON.parse(dataStr);
                    }
                } catch {
                    console.error(`Cannot parse json data: ${JSON.stringify(data)}`);
                }
            }

            if (data === undefined) {
                data = null;
            }

            // Set loading state during sendTo request
            this.setState({ loading: true });
            const instance = await this.getPatternAsync(
                this.props.schema.instance || `${this.props.oContext.adapterName}.${this.props.oContext.instance}`,
            );
            // Check that instance is alive
            if (instance !== `${this.props.oContext.adapterName}.${this.props.oContext.instance}`) {
                const alive = await this.props.oContext.socket.getState(`system.adapter.${instance}.alive`);
                if (!alive?.val) {
                    window.alert(I18n.t('jc_Instance %s is not alive', instance));
                    // no answer: the options of the schema, or a text field - not an endless spinner
                    this.showOptions(value, selectOptions);
                    return;
                }
            }
            void this.props.oContext.socket
                .sendTo(instance, this.props.schema.command || 'send', data)
                .then((list: unknown) => {
                    if (list && Array.isArray(list)) {
                        list.forEach(item =>
                            selectOptions.push(
                                typeof item === 'string'
                                    ? { label: item, value: item }
                                    : JSON.parse(JSON.stringify(item)),
                            ),
                        );
                    }

                    this.reportFilterLabels(selectOptions);

                    // if __different
                    if (Array.isArray(value)) {
                        selectOptions.unshift({
                            label: I18n.t(ConfigGeneric.DIFFERENT_LABEL),
                            value: ConfigGeneric.DIFFERENT_VALUE,
                        });
                        this.setState({ value: ConfigGeneric.DIFFERENT_VALUE, selectOptions, loading: false });
                    } else {
                        this.setState({ value, selectOptions, loading: false });
                    }
                })
                .catch(error => {
                    console.error('Error in autocompleteSendTo:', error);
                    // no answer: the options of the schema, or a text field
                    this.showOptions(value, selectOptions);
                });
        } else {
            this.showOptions(value, selectOptions);
        }
    }

    /**
     * Show the options of the schema only - the instance gave none
     *
     * @param value the value of the field
     * @param selectOptions the options of the schema
     */
    private showOptions(value: any, selectOptions: ConfigItemSelectOption[]): void {
        if (Array.isArray(value)) {
            // if __different
            selectOptions.unshift({
                label: I18n.t(ConfigGeneric.DIFFERENT_LABEL),
                value: ConfigGeneric.DIFFERENT_VALUE,
            });
            this.reportFilterLabels(selectOptions);
            this.setState({ value: ConfigGeneric.DIFFERENT_VALUE, selectOptions, loading: false });
        } else {
            // The value came from the list of the instance: without an entry of its own the field looks empty
            if (
                selectOptions.length &&
                value !== null &&
                value !== undefined &&
                value !== '' &&
                !selectOptions.find(item => item.value == value) // let "==" be and not ===
            ) {
                selectOptions.push({ label: value.toString(), value, noTranslation: true });
            }
            this.reportFilterLabels(selectOptions);
            this.setState({ value, selectOptions, loading: false });
        }
    }

    /** Report value-to-label mapping to parent table for filtering */
    reportFilterLabels(options: ConfigItemSelectOption[]): void {
        if (this.props.onFilterLabelUpdate && this.props.table && this.props.attr) {
            const valueToLabel: Record<string, string> = {};
            for (const opt of options) {
                if (opt.value !== ConfigGeneric.DIFFERENT_VALUE) {
                    valueToLabel[opt.value] = this.getText(
                        opt.label,
                        this.props.schema.noTranslation || opt.noTranslation,
                    );
                }
            }
            this.props.onFilterLabelUpdate(this.props.attr, valueToLabel);
        }
    }

    getContext(): string {
        const localContext: Record<string, any> = {};
        if (Array.isArray(this.props.schema.alsoDependsOn)) {
            this.props.schema.alsoDependsOn.forEach(
                attr => (localContext[attr] = ConfigGeneric.getValue(this.props.data, attr)),
            );
        }
        return JSON.stringify(localContext);
    }

    renderItem(error: unknown, disabled: boolean): JSX.Element | null {
        if (this.props.alive) {
            const localContext = this.getContext();
            if (localContext !== this.localContext || !this.initialized) {
                this.localContext = localContext;
                setTimeout(() => this.askInstance(), this.initialized ? 300 : 50);
                this.initialized = true;
            }
        } else if (!this.initialized && !this.initializedOffline) {
            // Without this the state never gets the stored value, and the field looks empty.
            // A list that the instance gave before it was stopped stays as it is.
            this.initializedOffline = true;
            setTimeout(() => this.askInstance(), 50);
        }

        let item;
        const options: ConfigItemSelectOption[] = this.state.selectOptions
            ? JSON.parse(JSON.stringify(this.state.selectOptions))
            : [];
        const isIndeterminate = Array.isArray(this.state.value) || this.state.value === ConfigGeneric.DIFFERENT_LABEL;

        if (isIndeterminate) {
            [...this.state.value]
                .filter(val => !options.find((it: any) => it.value === val))
                .forEach(it => options.push({ label: it.toString(), value: it, noTranslation: true }));

            item = { label: I18n.t(ConfigGeneric.DIFFERENT_LABEL), value: ConfigGeneric.DIFFERENT_VALUE };
            options.unshift(item);
        } else {
            item =
                this.state.value !== null &&
                this.state.value !== undefined &&
                options.find((item: any) => item.value == this.state.value); // let "==" be and not ===

            if (this.state.value !== null && this.state.value !== undefined && !item && this.props.schema.freeSolo) {
                item = { value: this.state.value, label: this.state.value, noTranslation: true };
                options.push(item);
            }
            item = item || null;
        }

        if (!options.length) {
            return (
                <TextField
                    variant="standard"
                    fullWidth
                    value={this.state.value ?? ''}
                    error={!!error}
                    disabled={disabled}
                    slotProps={{
                        htmlInput: { maxLength: this.props.schema.maxLength || this.props.schema.max || undefined },
                        input: {
                            endAdornment: this.state.loading ? (
                                <InputAdornment position="end">
                                    <CircularProgress size={20} />
                                </InputAdornment>
                            ) : null,
                        },
                    }}
                    onChange={e => {
                        const value = e.target.value;
                        this.setState(
                            { value },
                            () => this.props.attr && this.onChange(this.props.attr, (value || '').trim()),
                        );
                    }}
                    placeholder={this.getText(this.props.schema.placeholder)}
                    label={this.getText(this.props.schema.label)}
                    helperText={this.renderHelp(
                        this.props.schema.help,
                        this.props.schema.helpLink,
                        this.props.schema.noTranslation,
                    )}
                />
            );
        }
        return (
            <Autocomplete
                value={item}
                fullWidth
                freeSolo={!!this.props.schema.freeSolo}
                options={options}
                disabled={disabled}
                // With `freeSolo` the value can be a plain string typed by the user and is
                // therefore not necessarily one of the options.
                isOptionEqualToValue={(option, value) =>
                    option.value === (typeof value === 'string' ? value : value.value)
                }
                filterOptions={(options: ConfigItemSelectOption[], params) => {
                    const inputValue = params.inputValue.toLowerCase();
                    const filtered = options.filter(option => {
                        if (params.inputValue === '') {
                            return true;
                        }
                        // label/value may be numbers (or null/undefined), so coerce to string before comparing
                        // see https://github.com/ioBroker/ioBroker.admin/issues/3507
                        return (
                            this.getText(option.label ?? '', this.props.schema.noTranslation || option.noTranslation)
                                .toLowerCase()
                                .includes(inputValue) ||
                            String(option.value ?? '')
                                .toLowerCase()
                                .includes(inputValue)
                        );
                    });

                    if (this.props.schema.freeSolo && params.inputValue !== '') {
                        filtered.push({
                            label: params.inputValue,
                            value: params.inputValue,
                            noTranslation: true,
                        });
                    }

                    return filtered;
                }}
                getOptionLabel={(option: ConfigItemSelectOption | string): string =>
                    typeof option === 'object'
                        ? this.getText(option?.label ?? '', this.props.schema.noTranslation || option?.noTranslation)
                        : option
                }
                onInputChange={e => {
                    if (!e || !this.props.schema.freeSolo) {
                        return;
                    }

                    const val = (e.target as HTMLInputElement).value;
                    if (val !== this.state.value) {
                        this.setState({ value: val }, () => this.props.attr && this.onChange(this.props.attr, val));
                    }
                }}
                onChange={(_, value) => {
                    const val = typeof value === 'object' ? (value ? value.value : '') : value;
                    if (val !== this.state.value) {
                        this.setState({ value: val }, () => this.props.attr && this.onChange(this.props.attr, val));
                    }
                }}
                renderInput={params => (
                    <TextField
                        variant="standard"
                        {...params}
                        // inputProps are important and will be given in params
                        // inputProps={{maxLength: this.props.schema.maxLength || this.props.schema.max || undefined}}
                        error={!!error}
                        placeholder={this.getText(this.props.schema.placeholder)}
                        label={this.getText(this.props.schema.label)}
                        helperText={this.renderHelp(
                            this.props.schema.help,
                            this.props.schema.helpLink,
                            this.props.schema.noTranslation,
                        )}
                        disabled={disabled}
                        slotProps={{
                            // `params.slotProps` must be spread: `htmlInput` carries the `ref` of the
                            // input element (and the value/keyboard handlers), `inputLabel` the label
                            // association. Replacing the object drops them and MUI crashes with
                            // "Cannot read properties of null (reading 'setAttribute')" as soon as the
                            // dropdown opens.
                            ...params.slotProps,
                            input: {
                                ...params.slotProps.input,
                                endAdornment: (
                                    <>
                                        {this.state.loading ? (
                                            <InputAdornment position="end">
                                                <CircularProgress size={20} />
                                            </InputAdornment>
                                        ) : null}
                                        {disabled ? null : params.slotProps.input.endAdornment}
                                    </>
                                ),
                            },
                        }}
                    />
                )}
            />
        );
    }
}
