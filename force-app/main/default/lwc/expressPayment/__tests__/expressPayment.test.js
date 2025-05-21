/*
 * Copyright (c) 2025, salesforce.com, inc.
 * All rights reserved.
 * SPDX-License-Identifier: Apache-2.0
 * For full license text, see the LICENSE file in the repo
 * root or https://opensource.org/licenses/apache-2-0/
 */
import { createElement } from '@lwc/engine-dom';
import CustomTextMessageBubble from 'c/customTextMessageBubble';

describe('c-custom-text-message-bubble', () => {
    afterEach(() => {
        // The jsdom instance is shared across test cases in a single file so reset the DOM
        while (document.body.firstChild) {
            document.body.removeChild(document.body.firstChild);
        }
    });

    function createComponent(configuration = {}, conversationEntry = {}) {
        const element = createElement('c-custom-text-message-bubble', {
            is: CustomTextMessageBubble
        });
        element.configuration = configuration;
        element.conversationEntry = conversationEntry;
        document.body.appendChild(element);
        return element;
    }

    it('should generate correct message bubble class name for supported sender types', () => {
        const element = createComponent({}, {
            sender: { role: 'EndUser' },
            entryPayload: '{}'
        });
        
        expect(element.generateMessageBubbleClassname).toBe('embedded-messaging-message-payments-content EndUser');
    });

    it('should throw error for unsupported sender type', () => {
        const element = createComponent({}, {
            sender: { role: 'InvalidSender' },
            entryPayload: '{}'
        });
        
        expect(() => element.generateMessageBubbleClassname).toThrow('Unsupported participant type passed in: InvalidSender');
    });

    it('should detect static content message correctly', () => {
        const element = createComponent({}, {
            sender: { role: 'Agent' },
            entryPayload: JSON.stringify({
                abstractMessage: {
                    messageType: 'StaticContentMessage',
                    staticContent: { text: 'Test message' }
                }
            })
        });
        
        expect(element.isStaticContentMessage).toBe(true);
        expect(element.staticContentText).toBe('Test message');
    });

    it('should detect express payment message', () => {
        const element = createComponent({}, {
            sender: { role: 'Agent' },
            entryPayload: JSON.stringify({
                abstractMessage: {
                    messageType: 'StaticContentMessage',
                    staticContent: { text: 'Apple Pay payment' }
                }
            })
        });
        
        expect(element.isExpress).toBe(true);
    });

    it('should generate correct URL for EndUser', () => {
        const element = createComponent({}, {
            sender: { role: 'EndUser' },
            entryPayload: JSON.stringify({
                id: 'test123'
            })
        });
        
        expect(element.url).toBe('https://demo-automation01-qa222.demandware.net/on/demandware.store/Sites-RefArch-Site/en_US/Payments-Express?id=test123');
    });

    it('should handle window messages correctly', () => {
        const mockSendTextMessage = jest.fn();
        // const element = createComponent({
        //     util: {
        //         sendTextMessage: mockSendTextMessage
        //     }
        // }, {
        //     sender: { role: 'EndUser' },
        //     entryPayload: JSON.stringify({
        //         id: 'test123'
        //     })
        // });

        // Test successful payment
        const successEvent = new MessageEvent('message', {
            origin: 'https://demo-automation01-qa222.demandware.net',
            data: {
                id: 'test123',
                success: true,
                payload: { orderID: 'order123' }
            }
        });
        window.dispatchEvent(successEvent);
        expect(mockSendTextMessage).toHaveBeenCalledWith('I paid for order order123 with Apple Pay');

        // Test canceled payment
        const cancelEvent = new MessageEvent('message', {
            origin: 'https://demo-automation01-qa222.demandware.net',
            data: {
                id: 'test123',
                success: false
            }
        });
        window.dispatchEvent(cancelEvent);
        expect(mockSendTextMessage).toHaveBeenCalledWith('I canceled Apple Pay');
    });

    it('should clean up event listeners on disconnect', () => {
        const element = createComponent({}, {
            sender: { role: 'EndUser' },
            entryPayload: '{}'
        });
        
        const removeEventListenerSpy = jest.spyOn(window, 'removeEventListener');
        element.disconnectedCallback();
        expect(removeEventListenerSpy).toHaveBeenCalled();
    });
});