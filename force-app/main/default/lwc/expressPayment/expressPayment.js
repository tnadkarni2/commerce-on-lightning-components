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

const DOMAIN = 'https://zyom-004.unified.demandware.net';

export default class ExpressPayment extends LightningElement {
    windowMessageListener = null;

    /**
     * Deployment configuration data.
     * @type {Object}
     */
    @api configuration;

    /**
     * Conversation entry data.
     * @type {Object}
     */
    @api conversationEntry;

    get entryPayload() {
        return JSON.parse(this.conversationEntry.entryPayload) ?? null;
    }

    get entryId() {
        return this.entryPayload.id;
    }

    /**
     * Returns the URL for the express iframe
     * @returns {string}
     */
    get expressUrl() {
        return `${DOMAIN}/on/demandware.store/Sites-RefArch-Site/en_US/AgentPayments-Express?id=${this.entryId}`;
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

    handleWindowMessage(evt) {
        if (evt.data.type === 'express.dimensions') {
            const iframe = this.template.querySelector('iframe');
            iframe.style.height = 500 + 'px';
        }

        if (evt.origin !== DOMAIN || evt.data.id !== this.entryId) {
            return;
        }
        if (evt.data.success === true) {
            this.configuration.util.sendTextMessage(
                `I paid for order ${evt.data.payload.orderID} with Apple Pay using email ${evt.data.payload.email}`
            );
        } else if (evt.data.success === false) {
            this.configuration.util.sendTextMessage('I canceled Apple Pay');
        }
    }
}
