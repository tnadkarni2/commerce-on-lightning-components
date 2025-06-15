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
        if (this.windowMessageListener) {
            return;
        }

        this.windowMessageListener = (evt) => this._handleWindowMessage(evt);
        window.addEventListener('message', this.windowMessageListener);
    }

    disconnectedCallback() {
        window.removeEventListener('message', this.windowMessageListener);
        this.windowMessageListener = null;
    }

    _handleWindowMessage(event) {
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
                    detail: null,
                })
            );
        }
    }
}
