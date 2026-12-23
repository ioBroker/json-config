import React, { type JSX } from 'react';

import { InputLabel, FormControl, Button, TextField } from '@mui/material';

import { DialogSelectID } from '@iobroker/gui-components';

import type { ConfigItemObjectId } from '../types';
import StateValue from './wrapper/Components/StateValue';
import ConfigGeneric, { type ConfigGenericProps, type ConfigGenericState } from './ConfigGeneric';

const styles: Record<string, React.CSSProperties> = {
    flex: {
        display: 'flex',
    },
    button: {
        maxHeight: 48,
        marginLeft: 4,
        minWidth: 48,
    },
};

interface ConfigObjectIdProps extends ConfigGenericProps {
    schema: ConfigItemObjectId;
}

interface ConfigObjectIdState extends ConfigGenericState {
    showSelectId?: boolean;
    initialized?: boolean;
}

export default class ConfigObjectId extends ConfigGeneric<ConfigObjectIdProps, ConfigObjectIdState> {
    private fillOnSelect: { attr: string; pathInObject: string; overwrite?: boolean }[] = [];

    async componentDidMount(): Promise<void> {
        await super.componentDidMount();
        const { data, attr } = this.props;
        const value = ConfigGeneric.getValue(data, attr) || '';
        if (this.props.schema.fillOnSelect) {
            // parse common.name=>name,common.color=>color(X)
            const items = this.props.schema.fillOnSelect.split(',').map(it => it.trim());
            for (const item of items) {
                const parts = item.split('=>');
                if (parts.length === 2) {
                    const fillItem: { attr: string; pathInObject: string; overwrite?: boolean } = {
                        pathInObject: parts[0],
                        attr: parts[1],
                    };
                    if (fillItem.attr.includes('(X)') || fillItem.attr.includes('(x)')) {
                        fillItem.overwrite = true;
                        fillItem.attr = fillItem.attr.replace(/\(X\)|\(x\)/g, '');
                    }
                    this.fillOnSelect.push(fillItem);
                } else {
                    console.error(`Invalid format for fillOnSelect: ${this.props.schema.fillOnSelect}`);
                }
            }
        }

        this.setState({ value, initialized: true });
    }

    onObjectChanged = async (attr: string | undefined, value: string | undefined): Promise<void> => {
        await this.onChange(attr, value);
        if (this.fillOnSelect.length) {
            try {
                const obj = value && (await this.getCachedObject(value));
                if (obj) {
                    for (const item of this.fillOnSelect) {
                        if (item.overwrite || !ConfigGeneric.getValue(this.props.data, item.attr)) {
                            let objVal = ConfigGeneric.getValue(obj, item.pathInObject);
                            // Special case for translated name
                            if (typeof objVal === 'object') {
                                objVal = this.getText(objVal, true);
                            }
                            await this.onChange(item.attr, objVal);
                        }
                    }
                }
            } catch (e) {
                console.error(e.toString());
            }
        }
    };

    renderItem(error: string, disabled: boolean /* , defaultValue */): JSX.Element | null {
        if (!this.state.initialized) {
            return null;
        }
        const socket = this.props.oContext.socket;
        const { schema, attr } = this.props;
        const { value, showSelectId } = this.state;
        const help = this.renderHelp(schema.help, schema.helpLink, schema.noTranslation);

        return (
            <FormControl
                fullWidth
                variant="standard"
            >
                {schema.label ? <InputLabel shrink>{this.getText(schema.label)}</InputLabel> : null}
                <div style={styles.flex}>
                    <TextField
                        variant="standard"
                        fullWidth
                        value={value}
                        error={!!error}
                        disabled={disabled}
                        placeholder={this.getText(schema.placeholder)}
                        label={this.getText(schema.label)}
                        helperText={
                            schema.showValue ? (
                                <>
                                    <StateValue
                                        id={(value || '').toString().trim()}
                                        digits={schema.digits}
                                        oContext={this.props.oContext}
                                        getObject={id => this.getCachedObject(id)}
                                    />
                                    {help}
                                </>
                            ) : (
                                help
                            )
                        }
                        onChange={e => {
                            // Store it to have the possibility to access it in onObjectChanged
                            const value = Array.isArray(e.target.value) ? e.target.value[0] : e.target.value;
                            this.setState({ value }, () => attr && void this.onObjectChanged(attr, value));
                        }}
                    />
                    <Button
                        color="grey"
                        disabled={disabled}
                        style={styles.button}
                        size="small"
                        variant="outlined"
                        onClick={() => this.setState({ showSelectId: true })}
                    >
                        ...
                    </Button>
                </div>
                {showSelectId ? (
                    <DialogSelectID
                        imagePrefix={this.props.oContext.imagePrefix ?? '../..'}
                        dialogName={`admin.${this.props.oContext.adapterName}`}
                        filterFunc={schema.filterFunc}
                        themeType={this.props.oContext.themeType}
                        theme={this.props.oContext.theme}
                        types={schema.types ? (Array.isArray(schema.types) ? schema.types : [schema.types]) : undefined}
                        customFilter={schema.customFilter}
                        filters={schema.filters}
                        socket={socket}
                        selected={value}
                        root={schema.root}
                        onClose={() => this.setState({ showSelectId: false })}
                        onOk={value_ => {
                            const val = Array.isArray(value_) ? value_[0] : value_;
                            this.setState(
                                { showSelectId: false, value: val },
                                () => attr && void this.onObjectChanged(attr, val),
                            );
                        }}
                    />
                ) : null}
            </FormControl>
        );
    }
}
