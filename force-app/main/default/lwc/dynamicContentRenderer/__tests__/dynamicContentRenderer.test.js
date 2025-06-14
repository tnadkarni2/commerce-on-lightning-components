/*
 * Copyright (c) 2025, salesforce.com, inc.
 * All rights reserved.
 * SPDX-License-Identifier: Apache-2.0
 * For full license text, see the LICENSE file in the repo
 * root or https://opensource.org/licenses/apache-2-0/
 */
import { createElement } from 'lwc';
import DynamicContentRenderer from 'c/dynamicContentRenderer';

// Mock the labels
jest.mock(
    '../labels',
    () => ({
        applePayFailedLabel: 'Apple Pay failed',
        applePayCompletedLabel: 'Paid with Apple Pay',
    }),
    { virtual: true }
);

// Mock the configuration for event handling tests
const mockSendTextMessage = jest.fn();
// Mock the experience/styling module that child components depend on
jest.mock(
    'experience/styling',
    () => ({
        generateButtonSizeClass: jest.fn(() => 'mock-size-class'),
        generateButtonStretchClass: jest.fn(() => 'mock-stretch-class'),
        generateButtonStyleClass: jest.fn(() => 'mock-style-class'),
        generateElementAlignmentClass: jest.fn(() => 'mock-alignment-class'),
    }),
    { virtual: true }
);

describe('c-dynamic-content-renderer', () => {
    let element;

    beforeEach(() => {
        element = createElement('c-dynamic-content-renderer', {
            is: DynamicContentRenderer,
        });
        // Set up the configuration mock
        element.configuration = {
            util: {
                sendTextMessage: mockSendTextMessage,
            },
        };
        jest.clearAllMocks();
    });

    afterEach(() => {
        // Clean up DOM
        while (document.body.firstChild) {
            document.body.removeChild(document.body.firstChild);
        }
    });

    describe('Rich Text Content', () => {
        it('displays rich text content correctly', async () => {
            const conversationEntry = {
                sender: { role: 'Agent' },
                entryPayload: JSON.stringify({
                    abstractMessage: {
                        staticContent: {
                            text: 'Hello, this is a test message',
                        },
                    },
                }),
            };

            element.conversationEntry = conversationEntry;
            await Promise.resolve();

            // Add to DOM only for this test since it uses standard lightning components
            document.body.appendChild(element);
            await Promise.resolve();

            const richTextElement = element.querySelector('lightning-formatted-rich-text');
            expect(richTextElement).toBeTruthy();
            expect(richTextElement.value).toBe('Hello, this is a test message');
        });

        it('handles malformed JSON gracefully', async () => {
            element.conversationEntry = {
                sender: { role: 'Agent' },
                entryPayload: 'Invalid JSON {',
            };
            await Promise.resolve();

            // Add to DOM only for this test since it uses standard lightning components
            document.body.appendChild(element);
            await Promise.resolve();

            const richTextElement = element.querySelector('lightning-formatted-rich-text');
            expect(richTextElement.value).toBe('Invalid JSON {');
        });
    });

    describe('Public API', () => {
        it('accepts conversationEntry as input', async () => {
            const conversationEntry = {
                sender: { role: 'Chatbot' },
                entryPayload: JSON.stringify({
                    abstractMessage: {
                        staticContent: {
                            text: 'Test message',
                        },
                    },
                }),
            };

            // This should not throw an error
            element.conversationEntry = conversationEntry;
            await Promise.resolve();

            // Verify the property was set
            expect(element.conversationEntry).toEqual(conversationEntry);
        });

        it('updates when conversationEntry changes', async () => {
            const firstEntry = {
                sender: { role: 'Agent' },
                entryPayload: 'First message',
            };

            const secondEntry = {
                sender: { role: 'Chatbot' },
                entryPayload: 'Second message',
            };

            // Set first entry
            element.conversationEntry = firstEntry;
            await Promise.resolve();
            expect(element.conversationEntry).toEqual(firstEntry);

            // Change to second entry
            element.conversationEntry = secondEntry;
            await Promise.resolve();
            expect(element.conversationEntry).toEqual(secondEntry);
        });
    });

    describe('Event Handling', () => {
        it('handles addtocart event correctly', async () => {
            const event = new CustomEvent('addtocart', {
                detail: 'Test Product',
            });

            element.handleAddToCart(event);
            await Promise.resolve();

            expect(mockSendTextMessage).toHaveBeenCalledWith('Add Test Product to cart');
        });

        it('handles selectcategory event correctly', async () => {
            const event = new CustomEvent('selectcategory', {
                detail: 'Electronics',
            });

            element.handleSelectCategory(event);
            await Promise.resolve();

            expect(mockSendTextMessage).toHaveBeenCalledWith('Show more Electronics');
        });

        it('handles showproduct event correctly', async () => {
            const event = new CustomEvent('showproduct', {
                detail: 'Test Product',
            });

            element.handleShowProduct(event);
            await Promise.resolve();

            expect(mockSendTextMessage).toHaveBeenCalledWith('Show Test Product');
        });

        it('handles variant selection event correctly', async () => {
            const event = new CustomEvent('variantselect', {
                detail: { name: 'Size', option: 'small' },
            });

            element.handleVariantSelection(event);
            await Promise.resolve();

            expect(mockSendTextMessage).toHaveBeenCalledWith('small');
        });
    });

    describe('Integration Tests', () => {
        it('renders without errors for structured content', async () => {
            const productRecommendationsPayload = {
                contentType: 'productRecommendations',
                productsDetails: {
                    products: [{ name: 'Product 1', price: 100 }],
                    description: 'Test products',
                },
            };

            element.conversationEntry = {
                sender: { role: 'Chatbot' },
                entryPayload: JSON.stringify({
                    abstractMessage: {
                        staticContent: {
                            text: JSON.stringify(productRecommendationsPayload),
                        },
                    },
                }),
            };

            // This should not throw an error
            await Promise.resolve();
            expect(element.conversationEntry).toBeTruthy();
        });

        it('renders without errors for product details', async () => {
            const productDetailsPayload = {
                contentType: 'productDetails',
                details: {
                    id: '123',
                    title: 'Test Product',
                    description: 'A great test product',
                },
            };

            element.conversationEntry = {
                sender: { role: 'Chatbot' },
                entryPayload: JSON.stringify({
                    abstractMessage: {
                        staticContent: {
                            text: JSON.stringify(productDetailsPayload),
                        },
                    },
                }),
            };

            // This should not throw an error
            await Promise.resolve();
            expect(element.conversationEntry).toBeTruthy();
        });

        it('renders without errors for unsupported content', async () => {
            const unsupportedPayload = {
                contentType: 'unsupported',
                details: { message: 'Unknown type' },
            };

            element.conversationEntry = {
                sender: { role: 'Chatbot' },
                entryPayload: JSON.stringify({
                    abstractMessage: {
                        staticContent: {
                            text: JSON.stringify(unsupportedPayload),
                        },
                    },
                }),
            };

            // This should not throw an error and fall back to rich text
            await Promise.resolve();
            expect(element.conversationEntry).toBeTruthy();
        });
    });

    describe('Dual Payload Format Support - Integration Tests', () => {
        describe('Payload Processing', () => {
            it('processes nested productRecommendations format (Format 1) without errors', async () => {
                const nestedPayload = {
                    productRecommendations: {
                        productsDetails: {
                            description: 'Explore winter jackets',
                            products: [{ id: '1', name: 'Winter Jacket', price: 100 }],
                        },
                        categoryDetails: {
                            description: 'Browse categories',
                            categories: [{ id: 'mens', name: 'Mens' }],
                        },
                    },
                };

                // This should not throw an error and should process correctly
                expect(() => {
                    element.conversationEntry = {
                        sender: { role: 'Chatbot' },
                        entryPayload: JSON.stringify({
                            abstractMessage: {
                                staticContent: {
                                    text: JSON.stringify(nestedPayload),
                                },
                            },
                        }),
                    };
                }).not.toThrow();

                await Promise.resolve();

                // Verify the conversationEntry was set correctly
                expect(element.conversationEntry).toBeTruthy();
                expect(element.conversationEntry.sender.role).toBe('Chatbot');
            });

            it('processes flat contentType format (Format 2) without errors', async () => {
                const flatPayload = {
                    contentType: 'productRecommendations',
                    productsDetails: {
                        description: 'Explore winter jackets',
                        products: [{ id: '1', name: 'Winter Jacket', price: 100 }],
                    },
                    categoryDetails: {
                        description: 'Browse categories',
                        categories: [{ id: 'mens', name: 'Mens' }],
                    },
                };

                // This should not throw an error and should process correctly
                expect(() => {
                    element.conversationEntry = {
                        sender: { role: 'Chatbot' },
                        entryPayload: JSON.stringify({
                            abstractMessage: {
                                staticContent: {
                                    text: JSON.stringify(flatPayload),
                                },
                            },
                        }),
                    };
                }).not.toThrow();

                await Promise.resolve();

                // Verify the conversationEntry was set correctly
                expect(element.conversationEntry).toBeTruthy();
                expect(element.conversationEntry.sender.role).toBe('Chatbot');
            });

            it('handles format switching without errors', async () => {
                // First, set nested format
                const nestedPayload = {
                    productRecommendations: {
                        productsDetails: { products: [{ name: 'Nested Product' }] },
                    },
                };

                element.conversationEntry = {
                    sender: { role: 'Chatbot' },
                    entryPayload: JSON.stringify({
                        abstractMessage: {
                            staticContent: {
                                text: JSON.stringify(nestedPayload),
                            },
                        },
                    }),
                };

                await Promise.resolve();
                expect(element.conversationEntry.sender.role).toBe('Chatbot');

                // Then switch to flat format - should not cause errors
                const flatPayload = {
                    contentType: 'productRecommendations',
                    productsDetails: { products: [{ name: 'Flat Product' }] },
                };

                expect(() => {
                    element.conversationEntry = {
                        sender: { role: 'Chatbot' },
                        entryPayload: JSON.stringify({
                            abstractMessage: {
                                staticContent: {
                                    text: JSON.stringify(flatPayload),
                                },
                            },
                        }),
                    };
                }).not.toThrow();

                await Promise.resolve();
                expect(element.conversationEntry.sender.role).toBe('Chatbot');
            });

            it('handles invalid/malformed structured payloads gracefully', async () => {
                const malformedPayload = {
                    contentType: 'productRecommendations',
                    // Missing required nested data
                };

                // Should not throw error even with incomplete data
                expect(() => {
                    element.conversationEntry = {
                        sender: { role: 'Chatbot' },
                        entryPayload: JSON.stringify({
                            abstractMessage: {
                                staticContent: {
                                    text: JSON.stringify(malformedPayload),
                                },
                            },
                        }),
                    };
                }).not.toThrow();

                await Promise.resolve();
                expect(element.conversationEntry).toBeTruthy();
            });

            it('only processes structured content from Chatbot senders', async () => {
                const structuredPayload = {
                    contentType: 'productDetails',
                    details: { id: '123' },
                };

                // Set with Agent - should process as plain text without errors
                expect(() => {
                    element.conversationEntry = {
                        sender: { role: 'Agent' },
                        entryPayload: JSON.stringify({
                            abstractMessage: {
                                staticContent: {
                                    text: JSON.stringify(structuredPayload),
                                },
                            },
                        }),
                    };
                }).not.toThrow();

                await Promise.resolve();
                expect(element.conversationEntry.sender.role).toBe('Agent');

                // Set with Chatbot - should process as structured content without errors
                expect(() => {
                    element.conversationEntry = {
                        sender: { role: 'Chatbot' },
                        entryPayload: JSON.stringify({
                            abstractMessage: {
                                staticContent: {
                                    text: JSON.stringify(structuredPayload),
                                },
                            },
                        }),
                    };
                }).not.toThrow();

                await Promise.resolve();
                expect(element.conversationEntry.sender.role).toBe('Chatbot');
            });
        });

        describe('Event Handler Integration', () => {
            beforeEach(() => {
                // Set up a product recommendations payload for event testing
                const payload = {
                    contentType: 'productRecommendations',
                    productsDetails: {
                        products: [{ name: 'Test Product' }],
                    },
                };

                element.conversationEntry = {
                    sender: { role: 'Chatbot' },
                    entryPayload: JSON.stringify({
                        abstractMessage: {
                            staticContent: {
                                text: JSON.stringify(payload),
                            },
                        },
                    }),
                };
            });

            it('handles add to cart events with structured content', async () => {
                await Promise.resolve();

                const event = new CustomEvent('addtocart', {
                    detail: 'Test Product From Structured Data',
                });

                element.handleAddToCart(event);
                await Promise.resolve();

                expect(mockSendTextMessage).toHaveBeenCalledWith('Add Test Product From Structured Data to cart');
            });

            it('handles category selection events with structured content', async () => {
                await Promise.resolve();

                const event = new CustomEvent('selectcategory', {
                    detail: 'Electronics From Structured Data',
                });

                element.handleSelectCategory(event);
                await Promise.resolve();

                expect(mockSendTextMessage).toHaveBeenCalledWith('Show more Electronics From Structured Data');
            });

            it('handles product show events with structured content', async () => {
                await Promise.resolve();

                const event = new CustomEvent('showproduct', {
                    detail: 'Product From Structured Data',
                });

                element.handleShowProduct(event);
                await Promise.resolve();

                expect(mockSendTextMessage).toHaveBeenCalledWith('Show Product From Structured Data');
            });
        });
    });

    it('handles successful payment event correctly', async () => {
        const cartSummaryPayload = {
            contentType: 'cartSummary',
            details: {
                header: 'Your Cart',
                footer: 'Total: $50.00',
                items: [{ name: 'Test Product', price: 50 }],
            },
        };

        element.conversationEntry = {
            sender: { role: 'Chatbot' },
            entryPayload: JSON.stringify({
                abstractMessage: {
                    staticContent: {
                        text: JSON.stringify(cartSummaryPayload),
                    },
                },
            }),
        };

        // Add to DOM to enable template rendering
        document.body.appendChild(element);

        // Wait for DOM to update after setting conversationEntry
        await Promise.resolve();
        await Promise.resolve();

        const cartSummaryElement = element.querySelector('c-cart-summary');
        expect(cartSummaryElement).toBeTruthy();

        const event = new CustomEvent('payment', {
            detail: 'ORDER-123456',
        });

        cartSummaryElement.dispatchEvent(event);
        await Promise.resolve();

        expect(mockSendTextMessage).toHaveBeenCalledWith(
            '{"paymentConfirmed": {"contentType": "orderCompleted", "orderNumber": "ORDER-123456"}}'
        );
    });

    it('handles failed payment event correctly', async () => {
        const cartSummaryPayload = {
            contentType: 'cartSummary',
            details: {
                header: 'Your Cart',
                footer: 'Total: $50.00',
                items: [{ name: 'Test Product', price: 50 }],
            },
        };

        element.conversationEntry = {
            sender: { role: 'Chatbot' },
            entryPayload: JSON.stringify({
                abstractMessage: {
                    staticContent: {
                        text: JSON.stringify(cartSummaryPayload),
                    },
                },
            }),
        };

        // Add to DOM to enable template rendering
        document.body.appendChild(element);

        // Wait for DOM to update after setting conversationEntry
        await Promise.resolve();
        await Promise.resolve();

        const cartSummaryElement = element.querySelector('c-cart-summary');
        expect(cartSummaryElement).toBeTruthy();

        const event = new CustomEvent('payment', {
            detail: null, // Failed payment
        });

        cartSummaryElement.dispatchEvent(event);
        await Promise.resolve();

        expect(mockSendTextMessage).toHaveBeenCalledWith('Apple Pay failed');
    });

    it('handles payment event with undefined detail correctly', async () => {
        const cartSummaryPayload = {
            contentType: 'cartSummary',
            details: {
                header: 'Your Cart',
                footer: 'Total: $50.00',
            },
        };

        element.conversationEntry = {
            sender: { role: 'Chatbot' },
            entryPayload: JSON.stringify({
                abstractMessage: {
                    staticContent: {
                        text: JSON.stringify(cartSummaryPayload),
                    },
                },
            }),
        };

        // Add to DOM to enable template rendering
        document.body.appendChild(element);

        // Wait for DOM to update after setting conversationEntry
        await Promise.resolve();
        await Promise.resolve();

        const cartSummaryElement = element.querySelector('c-cart-summary');
        expect(cartSummaryElement).toBeTruthy();

        const event = new CustomEvent('payment', {
            detail: undefined, // Failed payment
        });

        cartSummaryElement.dispatchEvent(event);
        await Promise.resolve();

        expect(mockSendTextMessage).toHaveBeenCalledWith('Apple Pay failed');
    });
});
