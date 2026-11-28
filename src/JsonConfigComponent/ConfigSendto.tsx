import React, { type JSX } from 'react';

import { Button, CircularProgress, IconButton } from '@mui/material';

import { Warning as IconWarning, Error as IconError, Info as IconInfo, Close as IconClose } from '@mui/icons-material';

import { DialogConfirm, DialogError, DialogMessage, I18n, IconCopyToClipboard, copy } from '@iobroker/gui-components';

import type { BackEndCommand, ConfigItemSendTo } from '../types';
import ConfigGeneric, { type ConfigGenericProps, type ConfigGenericState } from './ConfigGeneric';
import Editor from './wrapper/Components/Editor';
import CustomModal from './wrapper/Components/CustomModal';

const styles: Record<string, React.CSSProperties> = {
    fullWidth: {
        width: '100%',
    },
};

function ip2int(ip: string): number {
    return ip.split('.').reduce((ipInt, octet) => (ipInt << 8) + parseInt(octet, 10), 0) >>> 0;
}

// copied from iobroker.admin/src-rx/src/Utils.js
function findNetworkAddressOfHost(obj: Record<string, any>, localIp: string): string | null {
    const networkInterfaces = obj?.native?.hardware?.networkInterfaces;
    if (!networkInterfaces) {
        return null;
    }

    let hostIp: string | undefined;

    // check ipv4 addresses
    Object.keys(networkInterfaces).forEach(inter =>
        networkInterfaces[inter].forEach((ip: Record<string, any>) => {
            if (ip.internal) {
                return;
            }
            if (localIp.includes(':') && ip.family !== 'IPv6') {
                return;
            }
            if (localIp.includes('.') && !localIp.match(/[^.\d]/) && ip.family !== 'IPv4') {
                return;
            }
            // if ip4 and not docker or wsl
            if (
                ip.family === 'IPv4' &&
                !ip.address.startsWith('172') &&
                (localIp === '127.0.0.0' || localIp === 'localhost' || localIp.match(/[^.\d]/))
            ) {
                // if DNS name
                hostIp = ip.address;
            } else if (!hostIp) {
                if (
                    ip.family === 'IPv4' &&
                    localIp.includes('.') &&
                    (ip2int(localIp) & ip2int(ip.netmask)) === (ip2int(ip.address) & ip2int(ip.netmask))
                ) {
                    hostIp = ip.address;
                } else {
                    hostIp = ip.address;
                }
            }
        }),
    );

    // check ipv6 addresses
    if (!hostIp) {
        Object.keys(networkInterfaces).forEach(inter =>
            networkInterfaces[inter].forEach((ip: Record<string, any>) => {
                if (ip.internal) {
                    return;
                }
                if (localIp.includes(':') && ip.family !== 'IPv6') {
                    return;
                }
                if (localIp.includes('.') && !localIp.match(/[^.\d]/) && ip.family !== 'IPv4') {
                    return;
                }
                if (
                    ip.family === 'IPv6' &&
                    (localIp === '127.0.0.0' || localIp === 'localhost' || localIp.match(/[^.\d]/))
                ) {
                    // if DNS name
                    hostIp = ip.address;
                } else if (!hostIp) {
                    if (
                        ip.family === 'IPv4' &&
                        localIp.includes('.') &&
                        (ip2int(localIp) & ip2int(ip.netmask)) === (ip2int(ip.address) & ip2int(ip.netmask))
                    ) {
                        hostIp = ip.address;
                    } else {
                        hostIp = ip.address;
                    }
                }
            }),
        );
    }

    if (!hostIp) {
        Object.keys(networkInterfaces).forEach(inter => {
            networkInterfaces[inter].forEach((ip: Record<string, any>) => {
                if (ip.internal) {
                    return;
                }
                if (localIp.includes(':') && ip.family !== 'IPv6') {
                    return;
                }
                if (localIp.includes('.') && !localIp.match(/[^.\d]/) && ip.family !== 'IPv4') {
                    return;
                }
                if (localIp === '127.0.0.0' || localIp === 'localhost' || localIp.match(/[^.\d]/)) {
                    // if DNS name
                    hostIp = ip.address;
                } else {
                    hostIp = ip.address;
                }
            });
        });
    }

    if (!hostIp) {
        Object.keys(networkInterfaces).forEach(inter => {
            networkInterfaces[inter].forEach((ip: Record<string, any>) => {
                if (ip.internal) {
                    return;
                }
                hostIp = ip.address;
            });
        });
    }

    return hostIp || null;
}

interface ConfigSendToProps extends ConfigGenericProps {
    schema: ConfigItemSendTo;
}

interface ConfigSendToState extends ConfigGenericState {
    _error: string;
    _message: string;
    _copyDialog: {
        text: string;
        title?: ioBroker.StringOrTranslated;
        type?: 'json' | 'css' | 'html' | 'json5' | 'yaml';
    } | null;
    hostname: string;
    running?: boolean;
    /** The sound of the last answer, played under the button, and the result text that came with it */
    _audio: { src: string; text: string } | null;
}

export default class ConfigSendto extends ConfigGeneric<ConfigSendToProps, ConfigSendToState> {
    /** Closes the copy dialog, after the check mark of the copy button was shown */
    private closeCopyDialogTimeout: ReturnType<typeof setTimeout> | null = null;

    componentWillUnmount(): void {
        if (this.closeCopyDialogTimeout) {
            clearTimeout(this.closeCopyDialogTimeout);
            this.closeCopyDialogTimeout = null;
        }
        super.componentWillUnmount();
    }

    async componentDidMount(): Promise<void> {
        await super.componentDidMount();

        let hostname = window.location.hostname;
        if (this.props.schema.openUrl) {
            // read admin host
            const adminInstance = await this.props.oContext.socket.getCurrentInstance();
            const instanceObj = await this.getCachedObject(
                `system.adapter.${adminInstance}` as ioBroker.ObjectIDs.Instance,
            );

            if (instanceObj) {
                const hostObj = await this.getCachedObject(`system.host.${instanceObj?.common?.host}`);
                if (hostObj) {
                    const ip = findNetworkAddressOfHost(hostObj, window.location.hostname);
                    if (ip) {
                        hostname = `${ip}:${window.location.port}`;
                    } else {
                        console.warn(
                            `Cannot find suitable IP in host ${instanceObj.common.host} for ${instanceObj._id}`,
                        );
                        return;
                    }
                }
            }
        }

        await new Promise<void>(resolve => {
            this.setState({ _error: '', _message: '', hostname }, resolve);
        });

        if (this.props.schema.onLoaded) {
            this._onClick().catch((err: Error) => console.error(err));
        }
    }

    renderErrorDialog(): JSX.Element | null {
        if (this.state._error) {
            return (
                <DialogError
                    text={this.state._error}
                    onClose={() => this.setState({ _error: '' })}
                />
            );
        }
        return null;
    }

    /** The player for the sound of the last answer: it starts by itself and can be played again, paused or closed */
    renderAudio(): JSX.Element | null {
        if (!this.state._audio) {
            return null;
        }
        const dark = this.props.oContext.themeType === 'dark';
        return (
            <div
                style={{
                    marginTop: 8,
                    padding: '8px 4px 8px 8px',
                    borderRadius: 8,
                    background: dark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.04)',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 4,
                }}
            >
                <div style={{ flexGrow: 1, minWidth: 0 }}>
                    <audio
                        // a new answer is a new sound, also if the URL is the same
                        key={this.state._audio.src}
                        src={this.state._audio.src}
                        controls
                        autoPlay
                        // the controls of the browser follow the theme
                        style={{ width: '100%', display: 'block', colorScheme: dark ? 'dark' : 'light' }}
                    />
                    {this.state._audio.text ? (
                        <div style={{ marginTop: 6, whiteSpace: 'pre-wrap', fontSize: 13, opacity: 0.8 }}>
                            {this.state._audio.text}
                        </div>
                    ) : null}
                </div>
                <IconButton
                    size="small"
                    title={I18n.t('jc_Close')}
                    onClick={() => this.setState({ _audio: null })}
                >
                    <IconClose fontSize="small" />
                </IconButton>
            </div>
        );
    }

    renderMessageDialog(): JSX.Element | null {
        if (this.state._message) {
            return (
                <DialogMessage
                    text={this.state._message}
                    onClose={() => this.setState({ _message: '' })}
                />
            );
        }
        return null;
    }

    renderCopyDialog(): JSX.Element | null {
        if (this.state._copyDialog) {
            return (
                <CustomModal
                    title={this.getText(this.state._copyDialog.title || I18n.t('jc_Result'))}
                    overflowHidden
                    onClose={() => {
                        this.setState({ _copyDialog: null });
                    }}
                    onApply={() => {
                        // Copy to clipboard. The icon of the button confirms it with a check mark, then the dialog closes.
                        copy(this.state._copyDialog!.text);
                        if (this.closeCopyDialogTimeout) {
                            clearTimeout(this.closeCopyDialogTimeout);
                        }
                        this.closeCopyDialogTimeout = setTimeout(() => {
                            this.closeCopyDialogTimeout = null;
                            this.setState({ _copyDialog: null });
                        }, 900);
                    }}
                    titleButtonApply={I18n.t('jc_Copy content')}
                    iconButtonApply={<IconCopyToClipboard />}
                >
                    <div style={{ width: 'calc(100vw - 40px)', height: 'calc(100vh - 188px)' }}>
                        <Editor
                            mode={this.state._copyDialog.type}
                            value={this.state._copyDialog.text}
                            name="CopyDialog"
                            themeType={this.props.oContext.themeType}
                            AceEditor={this.props.oContext.AceEditor}
                        />
                    </div>
                </CustomModal>
            );
        }
        return null;
    }

    async _onClick(): Promise<void> {
        this.props.oContext.onCommandRunning(true);
        // the sound of the last answer stops, the next answer may bring a new one
        this.setState({ running: true, _audio: null });

        const _origin = `${window.location.protocol}//${window.location.host}${window.location.pathname.replace(/\/index\.html$/, '')}`;
        const _originIp = `${window.location.protocol}//${this.state.hostname.split(':').length > 3 ? `[${this.state.hostname}]` : this.state.hostname}${window.location.pathname.replace(/\/index\.html$/, '')}`;

        let data: Record<string, any> | undefined | null = this.props.schema.data;
        if (data === undefined && this.props.schema.jsonData) {
            const dataStr = await this.getPatternAsync(
                this.props.schema.jsonData,
                {
                    _origin,
                    _originIp,
                    ...this.props.data,
                },
                true,
            );

            try {
                data = JSON.parse(dataStr);
            } catch {
                console.error(`Cannot parse json data: ${dataStr}`);
            }
        }
        data ??= null;
        if (this.props.schema.openUrl && !data) {
            data = {
                _origin,
                _originIp,
            };
        }
        let timeout: ReturnType<typeof setTimeout> | undefined;
        /**
         * The `timeout` of the schema elapsed and the button reported an error. An answer that comes
         * later is dropped: it must not turn the reported error into a success, apply `native` behind
         * the user's back or end a request that was started by the next click.
         */
        let timedOut = false;
        if (this.props.schema.timeout) {
            timeout = setTimeout(
                () => {
                    timedOut = true;
                    this.props.oContext.onCommandRunning(false);
                    this.setState({ _error: I18n.t('jc_Request timed out'), running: false });
                    this.showActionResult('error');
                },
                parseInt(this.props.schema.timeout as any as string, 10) || 10000,
            );
        }
        const instance = await this.getPatternAsync(
            this.props.schema.instance || `${this.props.oContext.adapterName}.${this.props.oContext.instance}`,
        );
        // Check that instance is alive
        if (instance !== `${this.props.oContext.adapterName}.${this.props.oContext.instance}`) {
            const alive = await this.props.oContext.socket.getState(`system.adapter.${instance}.alive`);
            if (!alive?.val) {
                if (timeout) {
                    clearTimeout(timeout);
                }
                // the button must not stay in the running state
                this.props.oContext.onCommandRunning(false);
                this.setState({ running: false });
                this.showActionResult('error');
                window.alert(I18n.t('jc_Instance %s is not alive', instance));
                return;
            }
        }
        void this.props.oContext.socket
            .sendTo(instance, this.props.schema.command || 'send', data)
            .then(
                async (response: {
                    error?: string;
                    args?: string[];
                    command?: BackEndCommand;
                    reloadBrowser?: boolean;
                    openUrl?: string;
                    window?: string;
                    /** URL or data URL (`data:audio/mpeg;base64,...`) of a sound to play under the button */
                    audio?: string;
                    result?: string;
                    native?: Record<string, any>;
                    saveConfig?: boolean;
                    /** Title for copy dialog */
                    copyDialog?: {
                        title?: ioBroker.StringOrTranslated;
                        text: string;
                        type?: 'json' | 'css' | 'html' | 'json5' | 'yaml';
                    };
                }) => {
                    if (timedOut) {
                        return;
                    }
                    if (timeout) {
                        clearTimeout(timeout);
                        timeout = undefined;
                    }
                    // The ws client of ioBroker answers by itself when the answer of the adapter takes
                    // longer than its `callbackTimeout` (30 s by default) or the connection is closed.
                    // That is no answer of the adapter and was shown as a success (ioBroker.admin#3737).
                    const ownAnswer = response as unknown;
                    if (ownAnswer === 'timeout' || ownAnswer === 'disconnected') {
                        this.showActionResult('error');
                        this.setState({
                            _error: I18n.t(
                                ownAnswer === 'timeout'
                                    ? 'jc_Request timed out'
                                    : 'jc_Something went wrong: may be no connection?',
                            ),
                        });
                        return;
                    }
                    if (response?.error) {
                        this.showActionResult('error');
                        if (this.props.schema.error?.[response.error]) {
                            let error = this.getText(this.props.schema.error[response.error]);
                            response.args?.forEach((arg: string) => (error = error.replace('%s', arg)));
                            this.setState({ _error: error });
                        } else {
                            this.setState({
                                _error: response.error
                                    ? typeof response.error === 'string'
                                        ? I18n.t(response.error)
                                        : JSON.stringify(response.error)
                                    : I18n.t('jc_Error'),
                            });
                        }
                    } else {
                        // the button confirms the success with a check mark
                        this.showActionResult('success');
                        if (response?.command) {
                            // If backend requested to refresh the config
                            this.props.oContext.onBackEndCommand?.(response.command);
                            return;
                        }
                        // a result listed in `schema.result` is shown with the text of the schema only (ioBroker.admin#3766)
                        const knownResult = !!(response?.result && this.props.schema.result?.[response.result]);
                        const audio = typeof response?.audio === 'string' ? response.audio : '';
                        if (audio) {
                            // The sound is played under the button and the result is shown with it, not in an alert.
                            // An adapter may send `openUrl` too, for the versions of admin without the player
                            let text = '';
                            if (knownResult) {
                                text = this.getText(this.props.schema.result![response.result!]);
                                response.args?.forEach((arg: string) => (text = text.replace('%s', arg)));
                            } else if (response?.result) {
                                text =
                                    typeof response.result === 'object'
                                        ? JSON.stringify(response.result)
                                        : I18n.t(String(response.result));
                            }
                            this.setState({ _audio: { src: audio, text } });
                        } else if (response?.reloadBrowser && this.props.schema.reloadBrowser) {
                            window.location.reload();
                        } else if (response?.openUrl && this.props.schema.openUrl) {
                            window.open(response.openUrl, response.window || this.props.schema.window || '_blank');
                        } else if (knownResult) {
                            let text = this.getText(this.props.schema.result![response.result!]);
                            response.args?.forEach((arg: string) => (text = text.replace('%s', arg)));
                            window.alert(text);
                        }

                        if (response?.native && this.props.schema.useNative) {
                            for (const [attr, val] of Object.entries(response.native)) {
                                await this.onChangeAsync(attr, val);
                            }

                            setTimeout(
                                () => this.props.oContext.forceUpdate(Object.keys(response.native!), this.props.data),
                                300,
                            );
                        } else if (response?.result) {
                            if (!knownResult && !audio) {
                                // like an error, a result that is a key of i18n is translated
                                window.alert(
                                    typeof response.result === 'object'
                                        ? JSON.stringify(response.result)
                                        : I18n.t(String(response.result)),
                                );
                            }
                        } else if (response?.copyDialog) {
                            this.setState({ _copyDialog: response.copyDialog });
                        }
                        // else: the check mark in the button says that it worked, an "Ok" alert is not needed

                        if (response?.saveConfig) {
                            this.props.onChange(undefined, null, undefined, true);
                        }
                    }
                },
            )
            .catch((e: any) => {
                if (timedOut) {
                    return;
                }
                this.showActionResult('error');
                if (this.props.schema.error && this.props.schema.error[e.toString()]) {
                    this.setState({ _error: this.getText(this.props.schema.error[e.toString()]) });
                } else {
                    this.setState({ _error: I18n.t(e.toString()) || I18n.t('jc_Error') });
                }
            })
            .then(() => {
                // after the timeout the button was released already and may run the next request
                if (!timedOut) {
                    this.props.oContext.onCommandRunning(false);
                    this.setState({ running: false });
                }
            });
    }

    renderDialogConfirm(): JSX.Element | null {
        if (!this.state.confirmDialog) {
            return null;
        }
        const confirm = this.state.confirmData || this.props.schema.confirm;
        if (!confirm) {
            throw new Error('Confirm dialog requested but no confirm data provided');
        }
        let icon = null;
        if (confirm.type === 'warning') {
            icon = <IconWarning />;
        } else if (confirm.type === 'error') {
            icon = <IconError />;
        } else if (confirm.type === 'info') {
            icon = <IconInfo />;
        }

        return (
            <DialogConfirm
                title={this.getText(confirm.title) || I18n.t('jc_Please confirm')}
                text={this.getText(confirm.text)}
                ok={this.getText(confirm.ok) || I18n.t('jc_Ok')}
                cancel={this.getText(confirm.cancel) || I18n.t('jc_Cancel')}
                icon={icon || undefined}
                onClose={isOk => this.setState({ confirmDialog: false }, () => isOk && this._onClick())}
            />
        );
    }

    renderItem(error: Error | undefined, disabled: boolean): JSX.Element {
        // named icons are animated while the request runs or is being confirmed, e.g. `refresh` turns
        const icon = this.getIcon(undefined, { busy: this.state.running, confirming: this.state.confirmDialog });

        return (
            <div style={styles.fullWidth}>
                <Button
                    variant={this.props.schema.variant || undefined}
                    color={this.props.schema.color || 'grey'}
                    style={{ ...styles.fullWidth, ...(this.props.schema.controlStyle || undefined) }}
                    disabled={disabled || !this.props.alive}
                    startIcon={icon}
                    endIcon={this.renderActionResult()}
                    title={
                        this.props.alive
                            ? this.getText(this.props.schema.title) || ''
                            : I18n.t('jc_Instance %s is not alive', this.props.oContext.instance.toString())
                    }
                    onClick={() => {
                        if (this.props.schema.confirm) {
                            this.setState({ confirmDialog: true });
                        } else {
                            this._onClick().catch((err: Error) => console.error(err));
                        }
                    }}
                >
                    {this.props.schema.showProcess && this.state.running ? (
                        <CircularProgress
                            size={20}
                            style={{ marginRight: 8 }}
                        />
                    ) : null}
                    {this.getText(this.props.schema.label, this.props.schema.noTranslation)}
                </Button>
                {this.renderAudio()}
                {this.renderErrorDialog()}
                {this.renderMessageDialog()}
                {this.renderCopyDialog()}
            </div>
        );
    }
}
