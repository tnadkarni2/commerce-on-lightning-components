/*
 * Copyright (c) 2025, salesforce.com, inc.
 * All rights reserved.
 * SPDX-License-Identifier: Apache-2.0
 * For full license text, see the LICENSE file in the repo
 * root or https://opensource.org/licenses/apache-2-0/
 */
import { api, LightningElement } from 'lwc';

export default class ExpressPayment extends LightningElement {
    windowMessageListener = null;
    loadTimeout = null;
    static LOAD_TIMEOUT_MS = 5000; // 5 seconds

    /**
     * Conversation entry data.
     * @type {string}
     */
    @api entryId;

    /**
     * Express payment URL domain.
     * @type {string}
     */
    @api expressPaymentUrl;

    /**
     * Returns the URL for the express iframe
     * @returns {string} URL for iframe
     */
    get expressUrl() {
        if (!this.expressPaymentUrl || !this.entryId) {
            return '';
        }
        return `${this.expressPaymentUrl}?id=${this.entryId}`;
    }

    connectedCallback() {
        // Check if express payment URL is empty or invalid
        if (!this.expressPaymentUrl || this.expressPaymentUrl.trim() === 'null') {
            console.warn('Express payment URL is "null" - marking as unavailable');
            this.dispatchEvent(
                new CustomEvent('expressloaded', {
                    detail: { available: false, reason: 'no_url' },
                })
            );
            return; // Don't set up listeners or timeout if no valid express URL
        }

        if (this.windowMessageListener) {
            return;
        }

        this.windowMessageListener = (evt) => this._handleWindowMessage(evt);
        window.addEventListener('message', this.windowMessageListener);

        // Start timeout when component connects
        this.startLoadTimeout();
    }

    disconnectedCallback() {
        if (this.windowMessageListener) {
            window.removeEventListener('message', this.windowMessageListener);
            this.windowMessageListener = null;
        }
        this.clearLoadTimeout();
    }

    startLoadTimeout() {
        // eslint-disable-next-line @lwc/lwc/no-async-operation
        this.loadTimeout = setTimeout(() => {
            console.warn('Express payment load timeout - marking as unavailable');

            // Remove the message listener to prevent further events
            if (this.windowMessageListener) {
                window.removeEventListener('message', this.windowMessageListener);
                this.windowMessageListener = null;
            }

            // Dispatch event to indicate timeout
            this.dispatchEvent(
                new CustomEvent('expressloaded', {
                    detail: { available: false, timeout: true },
                })
            );
        }, ExpressPayment.LOAD_TIMEOUT_MS);
    }

    clearLoadTimeout() {
        if (this.loadTimeout) {
            clearTimeout(this.loadTimeout);
            this.loadTimeout = null;
        }
    }

    _handleWindowMessage(event) {
        // Clear timeout since we received a message
        this.clearLoadTimeout();

        if (event.data.type === 'express.payment.available') {
            this.dispatchEvent(
                new CustomEvent('expressloaded', {
                    detail: { available: true },
                })
            );
        }

        if (event.data.type === 'express.payment.unavailable') {
            this.dispatchEvent(
                new CustomEvent('expressloaded', {
                    detail: { available: false },
                })
            );
        }

        // For payment events, process once and remove listener
        if (
            event.data.type === 'express.payment.success' ||
            event.data.type === 'express.payment.failure' ||
            event.data.type === 'express.payment.cancel'
        ) {
            // Remove the message listener so no further payment events are handled
            if (this.windowMessageListener) {
                window.removeEventListener('message', this.windowMessageListener);
                this.windowMessageListener = null;
            }
        }

        if (event.data.type === 'express.payment.success') {
            this.dispatchEvent(
                new CustomEvent('payment', {
                    bubbles: true,
                    detail: event.data.payload.orderId,
                })
            );
        }

        if (event.data.type === 'express.payment.failure') {
            this.dispatchEvent(
                new CustomEvent('payment', {
                    bubbles: true,
                    detail: { status: 'failure' },
                })
            );
        }

        if (event.data.type === 'express.payment.cancel') {
            console.log('express.payment.cancel event');
            this.dispatchEvent(
                new CustomEvent('payment', {
                    bubbles: true,
                    detail: { status: 'cancel' },
                })
            );
        }
    }
}
