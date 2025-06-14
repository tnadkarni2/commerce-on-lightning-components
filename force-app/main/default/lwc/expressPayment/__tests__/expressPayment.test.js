/*
 * Copyright (c) 2025, salesforce.com, inc.
 * All rights reserved.
 * SPDX-License-Identifier: Apache-2.0
 * For full license text, see the LICENSE file in the repo
 * root or https://opensource.org/licenses/apache-2-0/
 */
import { createElement } from 'lwc';
import ExpressPayment from 'c/expressPayment';

describe('c-express-payment', () => {
    let element;

    beforeEach(() => {
        element = createElement('c-express-payment', {
            is: ExpressPayment,
        });
        element.entryId = 'test-entry-123';
        element.expressPaymentUrl = 'https://example.com/express';
        document.body.appendChild(element);
    });

    afterEach(() => {
        while (document.body.firstChild) {
            document.body.removeChild(document.body.firstChild);
        }
        jest.clearAllMocks();
    });

    describe('Component initialization and properties', () => {
        it('should set properties correctly', () => {
            expect(element.entryId).toBe('test-entry-123');
            expect(element.expressPaymentUrl).toBe('https://example.com/express');
        });

        it('should generate correct express URL when both properties are set', () => {
            expect(element.expressUrl).toBe('https://example.com/express?id=test-entry-123');
        });

        it('should return empty string when expressPaymentUrl is missing', () => {
            element.expressPaymentUrl = '';
            expect(element.expressUrl).toBe('');
        });

        it('should return empty string when entryId is missing', () => {
            element.entryId = '';
            expect(element.expressUrl).toBe('');
        });

        it('should return empty string when both properties are missing', () => {
            element.expressPaymentUrl = '';
            element.entryId = '';
            expect(element.expressUrl).toBe('');
        });
    });

    describe('iframe rendering', () => {
        it('should render iframe with correct src', () => {
            const iframe = element.shadowRoot.querySelector('iframe');
            expect(iframe).not.toBeNull();
            expect(iframe.src).toBe('https://example.com/express?id=test-entry-123');
        });

        it('should have correct iframe attributes', () => {
            const iframe = element.shadowRoot.querySelector('iframe');
            expect(iframe.style.border).toBe('0px');
            expect(iframe.style.width).toBe('100%');
            expect(iframe.style.height).toBe('32px');
            expect(iframe.allow).toBe('payment *');
        });
    });

    describe('window message handling', () => {
        let mockDispatchEvent;

        beforeEach(() => {
            mockDispatchEvent = jest.spyOn(element, 'dispatchEvent');
        });

        afterEach(() => {
            mockDispatchEvent.mockRestore();
        });

        it('should handle express.payment.available message', () => {
            const mockEvent = {
                data: { type: 'express.payment.available' }
            };

            element.handleWindowMessage(mockEvent);

            expect(mockDispatchEvent).toHaveBeenCalledWith(
                expect.objectContaining({
                    type: 'expressloaded',
                    detail: { available: true }
                })
            );
        });

        it('should handle express.payment.unavailable message', () => {
            const mockEvent = {
                data: { type: 'express.payment.unavailable' }
            };

            element.handleWindowMessage(mockEvent);

            expect(mockDispatchEvent).toHaveBeenCalledWith(
                expect.objectContaining({
                    type: 'expressloaded',
                    detail: { available: false }
                })
            );
        });

        it('should handle express.payment.success message', () => {
            const mockEvent = {
                data: { 
                    type: 'express.payment.success',
                    payload: { orderId: 'order-123' }
                }
            };

            element.handleWindowMessage(mockEvent);

            expect(mockDispatchEvent).toHaveBeenCalledWith(
                expect.objectContaining({
                    type: 'payment',
                    detail: 'order-123'
                })
            );
        });

        it('should handle express.payment.failure message', () => {
            const mockEvent = {
                data: { type: 'express.payment.failure' }
            };

            element.handleWindowMessage(mockEvent);

            expect(mockDispatchEvent).toHaveBeenCalledWith(
                expect.objectContaining({
                    type: 'payment',
                    detail: null
                })
            );
        });
    });

    describe('lifecycle methods', () => {
        it('should add window message listener on connectedCallback', () => {
            const addEventListenerSpy = jest.spyOn(window, 'addEventListener');
            
            // Create a new element to test connectedCallback
            const newElement = createElement('c-express-payment', {
                is: ExpressPayment,
            });
            document.body.appendChild(newElement);

            expect(addEventListenerSpy).toHaveBeenCalledWith('message', expect.any(Function));
            
            addEventListenerSpy.mockRestore();
            document.body.removeChild(newElement);
        });

        it('should remove window message listener on disconnectedCallback', () => {
            const removeEventListenerSpy = jest.spyOn(window, 'removeEventListener');
            
            // Remove the element to trigger disconnectedCallback
            document.body.removeChild(element);

            expect(removeEventListenerSpy).toHaveBeenCalledWith('message', expect.any(Function));
            
            removeEventListenerSpy.mockRestore();
        });

        it('should not add duplicate listeners if connectedCallback is called multiple times', () => {
            const addEventListenerSpy = jest.spyOn(window, 'addEventListener');
            
            // Call connectedCallback multiple times
            element.connectedCallback();
            element.connectedCallback();

            // Should only be called once during initial setup
            expect(addEventListenerSpy).not.toHaveBeenCalled();
            
            addEventListenerSpy.mockRestore();
        });
    });

    describe('edge cases', () => {
        it('should handle null expressPaymentUrl', () => {
            element.expressPaymentUrl = null;
            expect(element.expressUrl).toBe('');
        });

        it('should handle undefined expressPaymentUrl', () => {
            element.expressPaymentUrl = undefined;
            expect(element.expressUrl).toBe('');
        });

        it('should handle null entryId', () => {
            element.entryId = null;
            expect(element.expressUrl).toBe('');
        });

        it('should handle undefined entryId', () => {
            element.entryId = undefined;
            expect(element.expressUrl).toBe('');
        });

        it('should handle different URL formats', () => {
            element.expressPaymentUrl = 'https://different-domain.com/path';
            expect(element.expressUrl).toBe('https://different-domain.com/path?id=test-entry-123');
        });

        it('should handle URL with trailing slash', () => {
            element.expressPaymentUrl = 'https://example.com/express/';
            expect(element.expressUrl).toBe('https://example.com/express/?id=test-entry-123');
        });
    });
});
