/*
 * Copyright (c) 2025, salesforce.com, inc.
 * All rights reserved.
 * SPDX-License-Identifier: Apache-2.0
 * For full license text, see the LICENSE file in the repo
 * root or https://opensource.org/licenses/apache-2-0/
 */
/**
 * @jest-environment jsdom
 */
import { createElement } from 'lwc';
import CommerceHeader from 'c/commerceHeader';
import { dispatchMessagingEvent, MESSAGING_EVENT } from 'lightningsnapin/eventStore';

// Mock the eventStore as a virtual module
jest.mock(
    'lightningsnapin/eventStore',
    () => ({
        dispatchMessagingEvent: jest.fn(),
        assignMessagingEventHandler: jest.fn(),
        MESSAGING_EVENT: {
            MINIMIZE_BUTTON_CLICK: 'MINIMIZE_BUTTON_CLICK',
            CLOSE_CONTAINER: 'CLOSE_CONTAINER',
            CLOSE_CONVERSATION: 'CLOSE_CONVERSATION',
        },
    }),
    { virtual: true }
);

describe('c-commerce-header basic interactions', () => {
    let element;
    let config;

    beforeEach(() => {
        // Build a fresh config object before each test
        config = {
            embeddedServiceMessagingChannel: { authMode: 'UnAuth' }, // default to guest
            util: { endSession: jest.fn() },
            transcript: {},
        };

        // Create the component and apply our config
        element = createElement('c-commerce-header', { is: CommerceHeader });
        element.configuration = config;
        element.conversationStatus = 'OPEN'; // default to an open chat
        document.body.appendChild(element);
    });

    afterEach(() => {
        // Clean up the DOM and reset mocks
        while (document.body.firstChild) {
            document.body.removeChild(document.body.firstChild);
        }
        jest.clearAllMocks();
    });

    it('dispatches MINIMIZE_BUTTON_CLICK when minimize clicked and conversationStatus is OPEN', () => {
        const btn = element.querySelector('button.minimizeButton');
        btn.click();

        expect(dispatchMessagingEvent).toHaveBeenCalledWith(MESSAGING_EVENT.MINIMIZE_BUTTON_CLICK, {});
    });

    it('dispatches CLOSE_CONTAINER when minimize clicked and conversationStatus is not OPEN', () => {
        element.conversationStatus = 'CLOSED'; // switch state

        const btn = element.querySelector('button.minimizeButton');
        btn.click();

        expect(dispatchMessagingEvent).toHaveBeenCalledWith(MESSAGING_EVENT.CLOSE_CONTAINER, {});
    });

    it('calls util.endSession() when End Chat clicked in authenticated context', async () => {
        // Rather than mutate, reassign the entire configuration
        config = {
            ...config,
            embeddedServiceMessagingChannel: { authMode: 'Auth' },
        };
        element.configuration = config;

        // Simulate user interaction: click the menu button to open the dropdown
        const menuButton = element.querySelector('button.menuButton');
        menuButton.click();
        await Promise.resolve(); // Allow component to update

        const endBtn = element.querySelector('button.slds-text-color_error');
        endBtn.click();

        // util.endSession should fire in Auth mode
        expect(config.util.endSession).toHaveBeenCalled();

        // And we should NOT dispatch a CLOSE_CONVERSATION event
        expect(dispatchMessagingEvent).not.toHaveBeenCalledWith(MESSAGING_EVENT.CLOSE_CONVERSATION, expect.anything());
    });

    it('dispatches CLOSE_CONVERSATION when End Chat clicked in unauthenticated context', async () => {
        // Default config.authMode is 'UnAuth'

        // Simulate user interaction: click the menu button to open the dropdown
        const menuButton = element.querySelector('button.menuButton');
        menuButton.click();
        await Promise.resolve(); // Allow component to update

        const endBtn = element.querySelector('button.slds-text-color_error');
        endBtn.click();

        expect(dispatchMessagingEvent).toHaveBeenCalledWith(MESSAGING_EVENT.CLOSE_CONVERSATION, {});
        expect(config.util.endSession).not.toHaveBeenCalled();
    });
});
