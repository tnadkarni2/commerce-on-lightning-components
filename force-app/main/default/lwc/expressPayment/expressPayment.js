/*
 * Copyright (c) 2025, salesforce.com, inc.
 * All rights reserved.
 * SPDX-License-Identifier: Apache-2.0
 * For full license text, see the LICENSE file in the repo
 * root or https://opensource.org/licenses/apache-2-0/
 */
import { api, LightningElement } from 'lwc';
// const MESSAGE_CONTENT_CLASS = 'embedded-messaging-message-payments-content';
// const ENDUSER = 'EndUser';
// const AGENT = 'Agent';
// const CHATBOT = 'Chatbot';
// const PARTICIPANT_TYPES = [ENDUSER, AGENT, CHATBOT];

export default class ExpressPayment extends LightningElement {
    windowMessageListener = null;

    /**
     * Conversation entry data.
     * @type {object}
     */
    @api entryId;

    /**
     * Returns the URL for the express iframe
     * @returns {string} URL for iframe
     */
    get expressUrl() {
        return `https://agentforce-checkout-production.mrt-storefront-staging.com/RefArch/en-US/express?id=${this.entryId}`;
    }

    connectedCallback() {
        if (this.windowMessageListener) {
            return;
        }

        this.windowMessageListener = (evt) => this.handleWindowMessage(evt);
        window.addEventListener('message', this.windowMessageListener);
    }

    disconnectedCallback() {
        window.removeEventListener('message', this.windowMessageListener);
        this.windowMessageListener = null;
    }

    handleWindowMessage(event) {
        if (event.data.type === 'express.payment.available') {
            console.log('express.payment.available');
            this.dispatchEvent(
                new CustomEvent('expressloaded', {
                    detail: { available: true },
                })
            );
        }

        if (event.data.type === 'express.payment.unavailable') {
            console.log('express.payment.unavailable');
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
        } else if (event.data.type === 'express.payment.failure') {
            this.dispatchEvent(
                new CustomEvent('payment', {
                    bubbles: true,
                    detail: null,
                })
            );
        }
    }
}
