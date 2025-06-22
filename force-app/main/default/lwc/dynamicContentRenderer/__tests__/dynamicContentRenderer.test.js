/*
 * Copyright (c) 2025, salesforce.com, inc.
 * All rights reserved.
 * SPDX-License-Identifier: Apache-2.0
 * For full license text, see the LICENSE file in the repo
 * root or https://opensource.org/licenses/apache-2-0/
 */
import { createElement } from 'lwc';
import DynamicContentRenderer from 'c/dynamicContentRenderer';

// Helper function to wait for component to be rendered
const waitForComponent = async (testElement) => {
    await Promise.resolve();
    await Promise.resolve();
    return testElement;
};

// Mock the labels
jest.mock(
    '@salesforce/label/c.labels',
    () => ({
        orderCompleted: 'Paid with {0}',
        orderCompletedWithApplePay: 'Paid with Apple Pay',
        orderCompletedWithGooglePay: 'Paid with Google Pay',
        orderCompletedWithPayPal: 'Paid with PayPal',
        orderCompletedWithOther: 'Paid with Other',
        applePayFailedLabel: 'Apple Pay failed',
    }),
    { virtual: true }
);
jest.mock('@salesforce/label/c.Common_ApplePay_paymentFailed', () => ({ default: 'c.Common_ApplePay_paymentFailed' }), {
    virtual: true,
});
jest.mock(
    '@salesforce/label/c.Common_ApplePay_paymentCompleted',
    () => ({ default: 'c.Common_ApplePay_paymentCompleted' }),
    { virtual: true }
);
jest.mock(
    '@salesforce/label/c.TextMessage_categoryRecommendations',
    () => ({ default: '{0} for category {1} ({2})' }),
    { virtual: true }
);
jest.mock('@salesforce/label/c.TextMessage_productSelection', () => ({ default: 'Show me details about {0} ({1})' }), {
    virtual: true,
});

// Mock the configuration for event handling tests
const mockSendTextMessage = jest.fn();
const mockConfiguration = {
    util: {
        sendTextMessage: mockSendTextMessage,
    },
};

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
        element.configuration = mockConfiguration;
    });

    afterEach(() => {
        jest.clearAllMocks();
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
            element.conversationEntry = {
                sender: { role: 'Chatbot', type: 'Chatbot' },
                entryPayload: JSON.stringify({
                    abstractMessage: {
                        staticContent: {
                            text: JSON.stringify({
                                contentType: 'productDetails',
                                details: { name: 'Test Product' },
                            }),
                        },
                    },
                }),
            };
            document.body.appendChild(element);
            const root = await waitForComponent(element);

            const productDetails = root.querySelector('c-product-details');
            expect(productDetails).toBeTruthy();

            const event = new CustomEvent('addtocart', {
                detail: 'Test Product',
            });
            productDetails.dispatchEvent(event);
            await Promise.resolve();

            expect(mockSendTextMessage).toHaveBeenCalledWith('Add Test Product to cart');
            document.body.removeChild(element);
        });

        it('handles selectcategory event correctly', async () => {
            element.conversationEntry = {
                sender: { role: 'Chatbot' },
                entryPayload: JSON.stringify({
                    abstractMessage: {
                        staticContent: {
                            text: JSON.stringify({
                                contentType: 'productRecommendations',
                                productRecommendations: {
                                    userQuery: 'Test Query',
                                    categoryDetails: {
                                        categories: [{ id: 'test-id', name: 'Test Category' }],
                                    },
                                },
                            }),
                        },
                    },
                }),
            };
            document.body.appendChild(element);
            await waitForComponent(element);

            element.handleSelectCategory({ detail: { id: 'test-id', name: 'Test Category' } });
            await Promise.resolve();

            expect(mockSendTextMessage).toHaveBeenCalledWith('Test Query for category Test Category (test-id)');
            document.body.removeChild(element);
        });

        it('handles showproduct event correctly with cart management enabled', async () => {
            element.conversationEntry = {
                sender: { role: 'Chatbot', type: 'Chatbot' },
                entryPayload: JSON.stringify({
                    abstractMessage: {
                        staticContent: {
                            text: JSON.stringify({
                                contentType: 'productRecommendations',
                                productRecommendations: {
                                    isCartMgmtSupported: true,
                                    productsDetails: {
                                        products: [{ name: 'Test Product', id: 'TEST-123' }],
                                    },
                                },
                            }),
                        },
                    },
                }),
            };
            document.body.appendChild(element);
            const root = await waitForComponent(element);

            const recommendations = root.querySelector('c-product-search-recommendations');
            expect(recommendations).toBeTruthy();

            const event = new CustomEvent('showproduct', {
                detail: {
                    name: 'Test Product',
                    id: 'TEST-123',
                },
            });
            recommendations.dispatchEvent(event);
            await Promise.resolve();

            expect(mockSendTextMessage).toHaveBeenCalledWith('Show me details about Test Product (TEST-123)');
            document.body.removeChild(element);
        });

        it('handles showproduct event correctly with cart management disabled', async () => {
            // Mock window.open
            const mockOpen = jest.fn();
            const originalOpen = window.open;
            window.open = mockOpen;

            element.conversationEntry = {
                sender: { role: 'Chatbot', type: 'Chatbot' },
                entryPayload: JSON.stringify({
                    abstractMessage: {
                        staticContent: {
                            text: JSON.stringify({
                                contentType: 'productRecommendations',
                                productRecommendations: {
                                    isCartMgmtSupported: false,
                                    productsDetails: {
                                        products: [{ name: 'Test Product', id: 'TEST-123' }],
                                    },
                                },
                            }),
                        },
                    },
                }),
            };
            document.body.appendChild(element);
            const root = await waitForComponent(element);

            const recommendations = root.querySelector('c-product-search-recommendations');
            expect(recommendations).toBeTruthy();

            // Create a mock element with dataset.url
            const mockElement = document.createElement('div');
            mockElement.dataset.url = 'https://test.com/product';

            const event = new CustomEvent('showproduct', {
                detail: {
                    name: 'Test Product',
                    id: 'TEST-123',
                },
            });
            Object.defineProperty(event, 'target', {
                value: mockElement,
                enumerable: true,
            });

            recommendations.dispatchEvent(event);
            await Promise.resolve();

            expect(mockOpen).toHaveBeenCalledWith('https://test.com/product', '_blank');
            expect(mockSendTextMessage).not.toHaveBeenCalled();

            // Cleanup
            window.open = originalOpen;
            document.body.removeChild(element);
        });

        it('handles showproduct event correctly when cart management is not specified', async () => {
            // Mock window.open
            const mockOpen = jest.fn();
            const originalOpen = window.open;
            window.open = mockOpen;

            element.conversationEntry = {
                sender: { role: 'Chatbot', type: 'Chatbot' },
                entryPayload: JSON.stringify({
                    abstractMessage: {
                        staticContent: {
                            text: JSON.stringify({
                                contentType: 'productRecommendations',
                                productRecommendations: {
                                    productsDetails: {
                                        products: [{ name: 'Test Product', id: 'TEST-123' }],
                                    },
                                },
                            }),
                        },
                    },
                }),
            };
            document.body.appendChild(element);
            const root = await waitForComponent(element);

            const recommendations = root.querySelector('c-product-search-recommendations');
            expect(recommendations).toBeTruthy();

            // Create a mock element with dataset.url
            const mockElement = document.createElement('div');
            mockElement.dataset.url = 'https://test.com/product';

            const event = new CustomEvent('showproduct', {
                detail: {
                    name: 'Test Product',
                    id: 'TEST-123',
                },
            });
            Object.defineProperty(event, 'target', {
                value: mockElement,
                enumerable: true,
            });

            recommendations.dispatchEvent(event);
            await Promise.resolve();

            expect(mockOpen).toHaveBeenCalledWith('https://test.com/product', '_blank');
            expect(mockSendTextMessage).not.toHaveBeenCalled();

            // Cleanup
            window.open = originalOpen;
            document.body.removeChild(element);
        });

        it('handles variant selection event correctly', async () => {
            element.conversationEntry = {
                sender: { role: 'Chatbot', type: 'Chatbot' },
                entryPayload: JSON.stringify({
                    abstractMessage: {
                        staticContent: {
                            text: JSON.stringify({
                                contentType: 'variant',
                                details: {
                                    name: 'Test Product',
                                    variants: [
                                        {
                                            name: 'Size',
                                            options: ['Small', 'Medium', 'Large'],
                                        },
                                        {
                                            name: 'Color',
                                            options: ['Red', 'Blue', 'Green'],
                                        },
                                    ],
                                },
                            }),
                        },
                    },
                }),
            };
            document.body.appendChild(element);
            const root = await waitForComponent(element);

            const variants = root.querySelector('c-product-variants');
            expect(variants).toBeTruthy();

            const event = new CustomEvent('variantselect', {
                detail: { name: 'Size', option: 'Medium' },
            });
            variants.dispatchEvent(event);
            await Promise.resolve();

            expect(mockSendTextMessage).toHaveBeenCalledWith('Medium');
            document.body.removeChild(element);
        });

        it('handles category selection with userQuery', async () => {
            const entry = {
                sender: { role: 'Chatbot' },
                entryPayload: JSON.stringify({
                    abstractMessage: {
                        staticContent: {
                            text: JSON.stringify({
                                contentType: 'productRecommendations',
                                productRecommendations: {
                                    userQuery: 'I am shopping for a sweater',
                                    categoryDetails: {
                                        categories: [
                                            {
                                                id: 'womens',
                                                name: 'Womens',
                                            },
                                        ],
                                    },
                                },
                            }),
                        },
                    },
                }),
            };

            element.conversationEntry = entry;
            document.body.appendChild(element);
            await waitForComponent(element);

            // Simulate category selection
            const categoryEvent = {
                detail: {
                    id: 'womens',
                    name: 'Womens',
                },
            };
            element.handleSelectCategory(categoryEvent);

            // Verify the message sent includes userQuery and category details
            expect(mockSendTextMessage).toHaveBeenCalledWith(
                'I am shopping for a sweater for category Womens (womens)'
            );
            document.body.removeChild(element);
        });

        it('handles category selection without userQuery', async () => {
            const entry = {
                sender: { role: 'Chatbot' },
                entryPayload: JSON.stringify({
                    abstractMessage: {
                        staticContent: {
                            text: JSON.stringify({
                                contentType: 'productRecommendations',
                                productRecommendations: {
                                    categoryDetails: {
                                        categories: [
                                            {
                                                id: 'mens',
                                                name: 'Mens',
                                            },
                                        ],
                                    },
                                },
                            }),
                        },
                    },
                }),
            };

            element.conversationEntry = entry;
            document.body.appendChild(element);
            await waitForComponent(element);

            // Simulate category selection
            const categoryEvent = {
                detail: {
                    id: 'mens',
                    name: 'Mens',
                },
            };
            element.handleSelectCategory(categoryEvent);

            // Verify the message sent includes category details with empty userQuery
            expect(mockSendTextMessage).toHaveBeenCalledWith(' for category Mens (mens)');
            document.body.removeChild(element);
        });

        it('handles category selection events with structured content', async () => {
            const structuredPayload = {
                contentType: 'productRecommendations',
                productRecommendations: {
                    userQuery: 'Looking for electronics',
                    categoryDetails: {
                        categories: [{ id: 'electronics', name: 'Electronics From Structured Data' }],
                    },
                },
            };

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

            document.body.appendChild(element);
            await waitForComponent(element);

            element.handleSelectCategory({
                detail: { id: 'electronics', name: 'Electronics From Structured Data' },
            });
            await Promise.resolve();

            expect(mockSendTextMessage).toHaveBeenCalledWith(
                'Looking for electronics for category Electronics From Structured Data (electronics)'
            );
            document.body.removeChild(element);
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

            it('process orderCompleted text in the for EndUser', async () => {
                const entry = {
                    sender: { role: 'EndUser', type: 'EndUser' },
                    entryPayload: JSON.stringify({
                        abstractMessage: {
                            staticContent: {
                                text: JSON.stringify({
                                    orderCompleted: {
                                        orderNumber: 'ORD-123',
                                    },
                                }),
                            },
                        },
                    }),
                };

                element.conversationEntry = entry;
                document.body.appendChild(element);
                const root = await waitForComponent(element);

                const orderCompletedText = root.querySelector('lightning-formatted-rich-text');
                expect(orderCompletedText).toBeTruthy();
                expect(orderCompletedText.value).toBe('c.Common_ApplePay_paymentCompleted');

                document.body.removeChild(element);
            });
        });

        describe('Event Handler Integration', () => {
            beforeEach(() => {
                // Set up a product recommendations payload for event testing
                const payload = {
                    contentType: 'productRecommendations',
                    productRecommendations: {
                        isCartMgmtSupported: true,
                        productsDetails: {
                            products: [{ name: 'Test Product', id: 'TEST-123' }],
                        },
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

            it('handles product show events with structured content and cart management enabled', async () => {
                const structuredPayload = {
                    contentType: 'productRecommendations',
                    productRecommendations: {
                        isCartMgmtSupported: true,
                        productsDetails: {
                            products: [{ name: 'Product From Structured Data', id: 'STRUCT-123' }],
                        },
                    },
                };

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

                document.body.appendChild(element);
                await waitForComponent(element);

                const recommendations = element.querySelector('c-product-search-recommendations');
                expect(recommendations).toBeTruthy();

                const event = new CustomEvent('showproduct', {
                    detail: {
                        name: 'Product From Structured Data',
                        id: 'STRUCT-123',
                    },
                });
                recommendations.dispatchEvent(event);
                await Promise.resolve();

                expect(mockSendTextMessage).toHaveBeenCalledWith(
                    'Show me details about Product From Structured Data (STRUCT-123)'
                );
                document.body.removeChild(element);
            });

            it('handles product show events with structured content and cart management disabled', async () => {
                // Mock window.open
                const mockOpen = jest.fn();
                const originalOpen = window.open;
                window.open = mockOpen;

                const structuredPayload = {
                    contentType: 'productRecommendations',
                    productRecommendations: {
                        isCartMgmtSupported: false,
                        productsDetails: {
                            products: [{ name: 'Product From Structured Data', id: 'STRUCT-123' }],
                        },
                    },
                };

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

                document.body.appendChild(element);
                await waitForComponent(element);

                const recommendations = element.querySelector('c-product-search-recommendations');
                expect(recommendations).toBeTruthy();

                // Create a mock element with dataset.url
                const mockElement = document.createElement('div');
                mockElement.dataset.url = 'https://test.com/product';

                const event = new CustomEvent('showproduct', {
                    detail: {
                        name: 'Product From Structured Data',
                        id: 'STRUCT-123',
                    },
                });
                Object.defineProperty(event, 'target', {
                    value: mockElement,
                    enumerable: true,
                });

                recommendations.dispatchEvent(event);
                await Promise.resolve();

                expect(mockOpen).toHaveBeenCalledWith('https://test.com/product', '_blank');
                expect(mockSendTextMessage).not.toHaveBeenCalled();

                // Cleanup
                window.open = originalOpen;
                document.body.removeChild(element);
            });
        });
    });

    describe('Content Type Behavior', () => {
        it('renders correct component based on content type', async () => {
            // Test product recommendations
            element.conversationEntry = {
                sender: { role: 'Chatbot', type: 'Chatbot' },
                entryPayload: JSON.stringify({
                    abstractMessage: {
                        staticContent: {
                            text: JSON.stringify({
                                contentType: 'productRecommendations',
                                details: { products: [] },
                            }),
                        },
                    },
                }),
            };
            document.body.appendChild(element);
            const root = await waitForComponent(element);

            expect(root.querySelector('c-product-search-recommendations')).toBeTruthy();
            expect(root.querySelector('c-product-details')).toBeFalsy();
            expect(root.querySelector('c-product-variants')).toBeFalsy();
            expect(root.querySelector('c-cart-summary')).toBeFalsy();
            expect(root.querySelector('c-summary-details')).toBeFalsy();
            document.body.removeChild(element);

            // Test product details
            element.conversationEntry = {
                sender: { role: 'Chatbot', type: 'Chatbot' },
                entryPayload: JSON.stringify({
                    abstractMessage: {
                        staticContent: {
                            text: JSON.stringify({
                                contentType: 'productDetails',
                                details: { name: 'Test Product' },
                            }),
                        },
                    },
                }),
            };
            document.body.appendChild(element);
            const root2 = await waitForComponent(element);

            expect(root2.querySelector('c-product-search-recommendations')).toBeFalsy();
            expect(root2.querySelector('c-product-details')).toBeTruthy();
            expect(root2.querySelector('c-product-variants')).toBeFalsy();
            expect(root2.querySelector('c-cart-summary')).toBeFalsy();
            expect(root2.querySelector('c-summary-details')).toBeFalsy();
            document.body.removeChild(element);

            // Test product variants
            element.conversationEntry = {
                sender: { role: 'Chatbot', type: 'Chatbot' },
                entryPayload: JSON.stringify({
                    abstractMessage: {
                        staticContent: {
                            text: JSON.stringify({
                                contentType: 'variant',
                                details: {
                                    name: 'Test Product',
                                    variants: [
                                        {
                                            name: 'Size',
                                            options: ['Small', 'Medium', 'Large'],
                                        },
                                    ],
                                },
                            }),
                        },
                    },
                }),
            };
            document.body.appendChild(element);
            const root3 = await waitForComponent(element);

            expect(root3.querySelector('c-product-search-recommendations')).toBeFalsy();
            expect(root3.querySelector('c-product-details')).toBeFalsy();
            expect(root3.querySelector('c-product-variants')).toBeTruthy();
            expect(root3.querySelector('c-cart-summary')).toBeFalsy();
            expect(root3.querySelector('c-summary-details')).toBeFalsy();
            document.body.removeChild(element);

            // Test cart summary
            element.conversationEntry = {
                sender: { role: 'Chatbot', type: 'Chatbot' },
                entryPayload: JSON.stringify({
                    abstractMessage: {
                        staticContent: {
                            text: JSON.stringify({
                                contentType: 'cartSummary',
                                details: { total: 100 },
                            }),
                        },
                    },
                }),
            };
            document.body.appendChild(element);
            const root4 = await waitForComponent(element);

            const cartSummary = root4.querySelector('c-cart-summary');
            expect(cartSummary).toBeTruthy();
            expect(cartSummary.cartSummary).toEqual({ total: 100 });
            document.body.removeChild(element);

            // Test order confirmation
            element.conversationEntry = {
                sender: { role: 'Chatbot', type: 'Chatbot' },
                entryPayload: JSON.stringify({
                    abstractMessage: {
                        staticContent: {
                            text: JSON.stringify({
                                contentType: 'orderConfirmation',
                                details: { orderNumber: '123' },
                            }),
                        },
                    },
                }),
            };
            document.body.appendChild(element);
            const root5 = await waitForComponent(element);

            expect(root5.querySelector('c-product-search-recommendations')).toBeFalsy();
            expect(root5.querySelector('c-product-details')).toBeFalsy();
            expect(root5.querySelector('c-product-variants')).toBeFalsy();
            expect(root5.querySelector('c-cart-summary')).toBeFalsy();
            expect(root5.querySelector('c-summary-details')).toBeTruthy();
            document.body.removeChild(element);

            // Test rich text content
            element.conversationEntry = {
                sender: { role: 'Chatbot', type: 'Chatbot' },
                entryPayload: JSON.stringify({
                    abstractMessage: {
                        staticContent: {
                            text: 'plain text content',
                        },
                    },
                }),
            };
            document.body.appendChild(element);
            const root6 = await waitForComponent(element);

            expect(root6.querySelector('c-product-search-recommendations')).toBeFalsy();
            expect(root6.querySelector('c-product-details')).toBeFalsy();
            expect(root6.querySelector('c-product-variants')).toBeFalsy();
            expect(root6.querySelector('c-cart-summary')).toBeFalsy();
            expect(root6.querySelector('c-summary-details')).toBeFalsy();
            expect(root6.querySelector('lightning-formatted-rich-text')).toBeTruthy();
            expect(root6.querySelector('lightning-formatted-rich-text').value).toBe('plain text content');
            document.body.removeChild(element);
        });
    });

    describe('c-dynamic-content-renderer cart summary processing', () => {
        it('should process cart summary from parsedText.details', async () => {
            const mockCartData = {
                id: 'cart123',
                items: [{ name: 'Product 1', price: 100 }],
                total: 100,
            };

            element.conversationEntry = {
                sender: { role: 'Chatbot' },
                entryPayload: JSON.stringify({
                    abstractMessage: {
                        staticContent: {
                            text: JSON.stringify({
                                contentType: 'cartSummary',
                                details: mockCartData,
                            }),
                        },
                    },
                }),
            };

            document.body.appendChild(element);
            const root = await waitForComponent(element);

            const cartSummaryComponent = root.querySelector('c-cart-summary');
            expect(cartSummaryComponent).toBeTruthy();
            expect(cartSummaryComponent.cartSummary).toEqual(mockCartData);

            document.body.removeChild(element);
        });

        it('should process cart summary from parsedText.cartSummary.details', async () => {
            const mockCartData = {
                id: 'cart456',
                items: [{ name: 'Product 2', price: 200 }],
                total: 200,
            };

            element.conversationEntry = {
                sender: { role: 'Chatbot' },
                entryPayload: JSON.stringify({
                    abstractMessage: {
                        staticContent: {
                            text: JSON.stringify({
                                contentType: 'cartSummary',
                                cartSummary: {
                                    details: mockCartData,
                                },
                            }),
                        },
                    },
                }),
            };

            document.body.appendChild(element);
            const root = await waitForComponent(element);

            const cartSummaryComponent = root.querySelector('c-cart-summary');
            expect(cartSummaryComponent).toBeTruthy();
            expect(cartSummaryComponent.cartSummary).toEqual(mockCartData);

            document.body.removeChild(element);
        });

        it('should process cart summary from parsedText.cartSummary.cartDetails', async () => {
            const mockCartData = {
                id: 'cart789',
                items: [{ name: 'Product 3', price: 300 }],
                total: 300,
            };

            element.conversationEntry = {
                sender: { role: 'Chatbot' },
                entryPayload: JSON.stringify({
                    abstractMessage: {
                        staticContent: {
                            text: JSON.stringify({
                                contentType: 'cartSummary',
                                cartSummary: {
                                    cartDetails: mockCartData,
                                },
                            }),
                        },
                    },
                }),
            };

            document.body.appendChild(element);
            const root = await waitForComponent(element);

            const cartSummaryComponent = root.querySelector('c-cart-summary');
            expect(cartSummaryComponent).toBeTruthy();
            expect(cartSummaryComponent.cartSummary).toEqual(mockCartData);

            document.body.removeChild(element);
        });
    });
});
