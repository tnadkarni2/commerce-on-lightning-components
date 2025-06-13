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
        document.body.appendChild(element);
    });

    afterEach(() => {
        while (document.body.firstChild) {
            document.body.removeChild(document.body.firstChild);
        }
        jest.clearAllMocks();
    });

    describe('Component initialization and properties', () => {
        it('should set entryId property correctly', () => {
            const testEntryId = 'test-entry-123';
            element.entryId = testEntryId;
            expect(element.entryId).toBe(testEntryId);
        });

        it('should have default entryId as undefined', () => {
            expect(element.entryId).toBeUndefined();
        });

        it('should render component without errors', () => {
            expect(element).not.toBeNull();
            expect(element.tagName.toLowerCase()).toBe('c-express-payment');
        });

        it('should handle property changes', () => {
            element.entryId = 'first-id';
            expect(element.entryId).toBe('first-id');

            element.entryId = 'second-id';
            expect(element.entryId).toBe('second-id');
        });
    });

    describe('Event listener management', () => {
        it('should set up window message listener when connected', () => {
            const addEventListenerSpy = jest.spyOn(window, 'addEventListener');

            // Create a new element to trigger connectedCallback
            const newElement = createElement('c-express-payment', {
                is: ExpressPayment,
            });
            document.body.appendChild(newElement);

            expect(addEventListenerSpy).toHaveBeenCalledWith('message', expect.any(Function));

            addEventListenerSpy.mockRestore();
            document.body.removeChild(newElement);
        });

        it('should clean up event listener when disconnected', () => {
            const removeEventListenerSpy = jest.spyOn(window, 'removeEventListener');

            const newElement = createElement('c-express-payment', {
                is: ExpressPayment,
            });
            document.body.appendChild(newElement);

            // Remove the element to trigger disconnectedCallback
            document.body.removeChild(newElement);

            expect(removeEventListenerSpy).toHaveBeenCalledWith('message', expect.any(Function));

            removeEventListenerSpy.mockRestore();
        });
    });

    describe('Component behavior validation', () => {
        it('should maintain entryId property through lifecycle', () => {
            const testId = 'lifecycle-test-123';
            element.entryId = testId;

            // Verify property persists
            expect(element.entryId).toBe(testId);

            // Change property
            element.entryId = 'changed-id';
            expect(element.entryId).toBe('changed-id');
        });

        it('should handle various entryId values', () => {
            const testValues = [
                'simple-id',
                'id-with-dashes',
                'id_with_underscores',
                '12345',
                'special@chars!',
                '',
                null,
                undefined,
            ];

            testValues.forEach((value) => {
                element.entryId = value;
                expect(element.entryId).toBe(value);
            });
        });

        it('should not throw errors during property assignment', () => {
            expect(() => {
                element.entryId = 'test1';
                element.entryId = 'test2';
                element.entryId = null;
                element.entryId = undefined;
                element.entryId = '';
            }).not.toThrow();
        });
    });

    describe('Event handling integration', () => {
        it('should have window message listener after connection', () => {
            // Create a fresh element to test connection
            const testElement = createElement('c-express-payment', {
                is: ExpressPayment,
            });

            const addEventListenerSpy = jest.spyOn(window, 'addEventListener');
            document.body.appendChild(testElement);

            // Verify listener was added
            expect(addEventListenerSpy).toHaveBeenCalledWith('message', expect.any(Function));

            document.body.removeChild(testElement);
            addEventListenerSpy.mockRestore();
        });

        it('should dispatch expressloaded event when payment is available', () => {
            const testElement = createElement('c-express-payment', {
                is: ExpressPayment,
            });
            document.body.appendChild(testElement);

            return new Promise((resolve) => {
                // Listen for the custom event
                testElement.addEventListener('expressloaded', (event) => {
                    expect(event.detail.available).toBe(true);
                    document.body.removeChild(testElement);
                    resolve();
                });

                // Simulate a window message event
                const messageEvent = new MessageEvent('message', {
                    data: {
                        type: 'express.payment.available',
                    },
                });
                window.dispatchEvent(messageEvent);
            });
        });

        it('should dispatch expressloaded event when payment is unavailable', () => {
            const testElement = createElement('c-express-payment', {
                is: ExpressPayment,
            });
            document.body.appendChild(testElement);

            return new Promise((resolve) => {
                // Listen for the custom event
                testElement.addEventListener('expressloaded', (event) => {
                    expect(event.detail.available).toBe(false);
                    document.body.removeChild(testElement);
                    resolve();
                });

                // Simulate a window message event
                const messageEvent = new MessageEvent('message', {
                    data: {
                        type: 'express.payment.unavailable',
                    },
                });
                window.dispatchEvent(messageEvent);
            });
        });

        it('should dispatch payment event on successful payment', () => {
            const testElement = createElement('c-express-payment', {
                is: ExpressPayment,
            });
            document.body.appendChild(testElement);

            const testOrderId = 'order-123';

            return new Promise((resolve) => {
                // Listen for the payment event
                testElement.addEventListener('payment', (event) => {
                    expect(event.detail).toBe(testOrderId);
                    expect(event.bubbles).toBe(true);
                    document.body.removeChild(testElement);
                    resolve();
                });

                // Simulate a successful payment message
                const messageEvent = new MessageEvent('message', {
                    data: {
                        type: 'express.payment.success',
                        payload: {
                            orderId: testOrderId,
                        },
                    },
                });
                window.dispatchEvent(messageEvent);
            });
        });

        it('should dispatch payment event on payment failure', () => {
            const testElement = createElement('c-express-payment', {
                is: ExpressPayment,
            });
            document.body.appendChild(testElement);

            return new Promise((resolve) => {
                // Listen for the payment event
                testElement.addEventListener('payment', (event) => {
                    expect(event.detail).toBeNull();
                    expect(event.bubbles).toBe(true);
                    document.body.removeChild(testElement);
                    resolve();
                });

                // Simulate a failed payment message
                const messageEvent = new MessageEvent('message', {
                    data: {
                        type: 'express.payment.failure',
                    },
                });
                window.dispatchEvent(messageEvent);
            });
        });
    });

    describe('Component reliability', () => {
        it('should handle multiple instantiation and cleanup cycles', () => {
            const elements = [];

            // Create multiple elements
            for (let i = 0; i < 3; i++) {
                const el = createElement('c-express-payment', {
                    is: ExpressPayment,
                });
                el.entryId = `test-${i}`;
                document.body.appendChild(el);
                elements.push(el);
            }

            // Verify all were created successfully
            elements.forEach((el, index) => {
                expect(el.entryId).toBe(`test-${index}`);
            });

            // Clean up all elements
            elements.forEach((el) => {
                document.body.removeChild(el);
            });
        });

        it('should handle rapid property changes without errors', () => {
            expect(() => {
                for (let i = 0; i < 100; i++) {
                    element.entryId = `rapid-test-${i}`;
                }
            }).not.toThrow();

            expect(element.entryId).toBe('rapid-test-99');
        });

        it('should maintain independence between component instances', () => {
            const element1 = createElement('c-express-payment', {
                is: ExpressPayment,
            });
            const element2 = createElement('c-express-payment', {
                is: ExpressPayment,
            });

            element1.entryId = 'first-component';
            element2.entryId = 'second-component';

            document.body.appendChild(element1);
            document.body.appendChild(element2);

            expect(element1.entryId).toBe('first-component');
            expect(element2.entryId).toBe('second-component');

            document.body.removeChild(element1);
            document.body.removeChild(element2);
        });
    });
});
