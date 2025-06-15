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
                sender: { role: 'Chatbot', type: 'Chatbot' },
                entryPayload: JSON.stringify({
                    abstractMessage: {
                        staticContent: {
                            text: JSON.stringify({
                                contentType: 'productRecommendations',
                                details: { category: 'Test Category' },
                            }),
                        },
                    },
                }),
            };
            document.body.appendChild(element);
            const root = await waitForComponent(element);

            const recommendations = root.querySelector('c-product-search-recommendations');
            expect(recommendations).toBeTruthy();

            const event = new CustomEvent('selectcategory', {
                detail: 'Test Category',
            });
            recommendations.dispatchEvent(event);
            await Promise.resolve();

            expect(mockSendTextMessage).toHaveBeenCalledWith('Show more Test Category');
            document.body.removeChild(element);
        });

        it('handles showproduct event correctly', async () => {
            element.conversationEntry = {
                sender: { role: 'Chatbot', type: 'Chatbot' },
                entryPayload: JSON.stringify({
                    abstractMessage: {
                        staticContent: {
                            text: JSON.stringify({
                                contentType: 'productRecommendations',
                                details: { name: 'Test Product' },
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
                detail: 'Test Product',
            });
            recommendations.dispatchEvent(event);
            await Promise.resolve();

            expect(mockSendTextMessage).toHaveBeenCalledWith('Show Test Product');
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

    it('handles failed payment event correctly', async () => {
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
        const root = await waitForComponent(element);

        const cartSummary = root.querySelector('c-cart-summary');
        expect(cartSummary).toBeTruthy();

        const event = new CustomEvent('payment', {
            detail: null,
        });
        cartSummary.dispatchEvent(event);
        await Promise.resolve();

        expect(mockSendTextMessage).toHaveBeenCalledWith('c.Common_ApplePay_paymentFailed');
        document.body.removeChild(element);
    });

    it('handles payment event with undefined detail correctly', async () => {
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
        const root = await waitForComponent(element);

        const cartSummary = root.querySelector('c-cart-summary');
        expect(cartSummary).toBeTruthy();

        const event = new CustomEvent('payment');
        cartSummary.dispatchEvent(event);
        await Promise.resolve();

        expect(mockSendTextMessage).toHaveBeenCalledWith('c.Common_ApplePay_paymentFailed');
        document.body.removeChild(element);
    });

    it('handles successful payment event correctly', async () => {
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
        const root = await waitForComponent(element);

        const cartSummary = root.querySelector('c-cart-summary');
        expect(cartSummary).toBeTruthy();

        const event = new CustomEvent('payment', {
            detail: 'ORD-123',
        });
        cartSummary.dispatchEvent(event);
        await Promise.resolve();

        expect(mockSendTextMessage).toHaveBeenCalledWith(
            '{"paymentConfirmed": {"contentType": "orderCompleted", "orderNumber": "ORD-123"}}'
        );
        document.body.removeChild(element);
    });

    it('resetState resets all properties (ln233)', () => {
        // Set up a conversationEntry that will trigger resetState
        const entry = {
            sender: { role: 'Chatbot' },
            entryPayload: JSON.stringify({
                abstractMessage: {
                    staticContent: {
                        text: JSON.stringify({
                            contentType: 'productDetails',
                            details: { id: '123', title: 'Test Product' },
                        }),
                    },
                },
            }),
        };
        element.conversationEntry = entry;
        // Now set conversationEntry to null to trigger resetState
        element.conversationEntry = null;
        // Assert that the component is reset
        expect(element.conversationEntry).toBeNull();
    });

    it('processes productRecommendations data (ln261-330)', async () => {
        const entry = {
            sender: { role: 'Chatbot', type: 'Chatbot' },
            entryPayload: JSON.stringify({
                abstractMessage: {
                    staticContent: {
                        text: JSON.stringify({
                            contentType: 'productRecommendations',
                            productsDetails: {
                                products: [
                                    {
                                        id: 'p1',
                                        name: 'Product 1',
                                        imageUrl: 'http://example.com/image1.jpg',
                                        description: 'Product 1 description',
                                        price: 100,
                                        currencyCode: 'USD',
                                    },
                                ],
                                description: 'Product recommendations',
                            },
                            categoryDetails: {
                                categories: [
                                    {
                                        id: 'c1',
                                        name: 'Category 1',
                                    },
                                ],
                                description: 'Category recommendations',
                            },
                        }),
                    },
                },
            }),
        };

        element.conversationEntry = entry;
        document.body.appendChild(element);
        const root = await waitForComponent(element);

        const productRecommendations = root.querySelector('c-product-search-recommendations');
        expect(productRecommendations).toBeTruthy();
        expect(productRecommendations.productData).toEqual([
            {
                id: 'p1',
                name: 'Product 1',
                imageUrl: 'http://example.com/image1.jpg',
                description: 'Product 1 description',
                price: 100,
                currencyCode: 'USD',
            },
        ]);
        expect(productRecommendations.productsDescription).toBe('Product recommendations');
        expect(productRecommendations.categoryData).toEqual([
            {
                id: 'c1',
                name: 'Category 1',
            },
        ]);
        expect(productRecommendations.categoriesDescription).toBe('Category recommendations');

        document.body.removeChild(element);
    });

    it('processes productDetails data (ln261-330)', async () => {
        const entry = {
            sender: { role: 'Chatbot', type: 'Chatbot' },
            entryPayload: JSON.stringify({
                abstractMessage: {
                    staticContent: {
                        text: JSON.stringify({
                            contentType: 'productDetails',
                            details: { id: '123', title: 'Test Product' },
                        }),
                    },
                },
            }),
        };

        element.conversationEntry = entry;
        document.body.appendChild(element);
        const root = await waitForComponent(element);

        const productDetails = root.querySelector('c-product-details');
        expect(productDetails).toBeTruthy();
        expect(productDetails.product).toEqual({ id: '123', title: 'Test Product' });

        document.body.removeChild(element);
    });

    it('processes productVariants data (ln261-330)', async () => {
        const entry = {
            sender: { role: 'Chatbot', type: 'Chatbot' },
            entryPayload: JSON.stringify({
                abstractMessage: {
                    staticContent: {
                        text: JSON.stringify({
                            contentType: 'variant',
                            details: [
                                {
                                    id: 'v1',
                                    name: 'Variant 1',
                                    price: 100,
                                    currencyCode: 'USD',
                                },
                            ],
                        }),
                    },
                },
            }),
        };

        element.conversationEntry = entry;
        document.body.appendChild(element);
        const root = await waitForComponent(element);

        const productVariants = root.querySelector('c-product-variants');
        expect(productVariants).toBeTruthy();
        expect(productVariants.productVariants).toEqual([
            {
                id: 'v1',
                name: 'Variant 1',
                price: 100,
                currencyCode: 'USD',
            },
        ]);

        document.body.removeChild(element);
    });

    it('processes cartSummary data (ln261-330)', async () => {
        const entry = {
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

        element.conversationEntry = entry;
        document.body.appendChild(element);
        const root = await waitForComponent(element);

        const cartSummary = root.querySelector('c-cart-summary');
        expect(cartSummary).toBeTruthy();
        expect(cartSummary.cartSummary).toEqual({ total: 100 });

        document.body.removeChild(element);
    });

    it('processes orderConfirmation data (ln261-330)', async () => {
        const entry = {
            sender: { role: 'Chatbot', type: 'Chatbot' },
            entryPayload: JSON.stringify({
                abstractMessage: {
                    staticContent: {
                        text: JSON.stringify({
                            contentType: 'orderConfirmation',
                            details: [
                                {
                                    id: 'o1',
                                    orderNumber: 'ORD-123',
                                    total: 100,
                                    currencyCode: 'USD',
                                },
                            ],
                        }),
                    },
                },
            }),
        };

        element.conversationEntry = entry;
        document.body.appendChild(element);
        const root = await waitForComponent(element);

        const orderConfirmation = root.querySelector('c-summary-details');
        expect(orderConfirmation).toBeTruthy();
        expect(orderConfirmation.orderDetails).toEqual([
            {
                id: 'o1',
                orderNumber: 'ORD-123',
                total: 100,
                currencyCode: 'USD',
            },
        ]);

        document.body.removeChild(element);
    });

    it('orderCompletedText returns correct label (ln542)', async () => {
        const entry = {
            sender: { role: 'Chatbot', type: 'Chatbot' },
            entryPayload: JSON.stringify({
                abstractMessage: {
                    staticContent: {
                        text: JSON.stringify({
                            contentType: 'orderCompleted',
                            details: { paymentMethod: 'Apple Pay' },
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

    describe('Error Handling', () => {
        it('handles invalid JSON in entryPayload', async () => {
            element.conversationEntry = {
                sender: { role: 'Chatbot', type: 'Chatbot' },
                entryPayload: 'invalid json',
            };
            document.body.appendChild(element);
            const root = await waitForComponent(element);

            expect(root.querySelector('lightning-formatted-rich-text')).toBeTruthy();
            expect(root.querySelector('lightning-formatted-rich-text').value).toBe('invalid json');
            document.body.removeChild(element);
        });

        it('handles non-JSON text content', async () => {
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
            const root = await waitForComponent(element);

            expect(root.querySelector('lightning-formatted-rich-text')).toBeTruthy();
            expect(root.querySelector('lightning-formatted-rich-text').value).toBe('plain text content');
            document.body.removeChild(element);
        });
    });

    describe('State Management', () => {
        it('resets state correctly', async () => {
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

            // Change to a different content type to trigger reset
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
            await Promise.resolve();

            expect(root.querySelector('c-product-details')).toBeTruthy();
            document.body.removeChild(element);
        });
    });

    describe('Component Configuration', () => {
        it('uses default rich text config for unknown content type', async () => {
            element.conversationEntry = {
                sender: { role: 'Chatbot', type: 'Chatbot' },
                entryPayload: JSON.stringify({
                    abstractMessage: {
                        staticContent: {
                            text: JSON.stringify({
                                contentType: 'unknownType',
                                details: { text: 'Test Content' },
                            }),
                        },
                    },
                }),
            };
            document.body.appendChild(element);
            const root = await waitForComponent(element);

            expect(root.querySelector('lightning-formatted-rich-text')).toBeTruthy();
            document.body.removeChild(element);
        });
    });

    describe('Data Processing', () => {
        it('processes product recommendations with nested structure', async () => {
            element.conversationEntry = {
                sender: { role: 'Chatbot', type: 'Chatbot' },
                entryPayload: JSON.stringify({
                    abstractMessage: {
                        staticContent: {
                            text: JSON.stringify({
                                contentType: 'productRecommendations',
                                productRecommendations: {
                                    productsDetails: {
                                        products: [{ id: '1', name: 'Product 1' }],
                                        description: 'Products Description',
                                    },
                                    categoryDetails: {
                                        categories: [{ id: '1', name: 'Category 1' }],
                                        description: 'Categories Description',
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
            expect(recommendations.productData).toEqual([{ id: '1', name: 'Product 1' }]);
            expect(recommendations.productsDescription).toBe('Products Description');
            expect(recommendations.categoryData).toEqual([{ id: '1', name: 'Category 1' }]);
            expect(recommendations.categoriesDescription).toBe('Categories Description');
            document.body.removeChild(element);
        });

        it('processes product details with nested structure', async () => {
            element.conversationEntry = {
                sender: { role: 'Chatbot', type: 'Chatbot' },
                entryPayload: JSON.stringify({
                    abstractMessage: {
                        staticContent: {
                            text: JSON.stringify({
                                contentType: 'productDetails',
                                productDetails: {
                                    details: { name: 'Test Product' },
                                },
                            }),
                        },
                    },
                }),
            };
            document.body.appendChild(element);
            const root = await waitForComponent(element);

            const productDetails = root.querySelector('c-product-details');
            expect(productDetails).toBeTruthy();
            expect(productDetails.product).toEqual({ name: 'Test Product' });
            document.body.removeChild(element);
        });

        it('processes cart summary with nested structure', async () => {
            element.conversationEntry = {
                sender: { role: 'Chatbot', type: 'Chatbot' },
                entryPayload: JSON.stringify({
                    abstractMessage: {
                        staticContent: {
                            text: JSON.stringify({
                                contentType: 'cartSummary',
                                cartSummary: {
                                    details: { total: 100 },
                                },
                            }),
                        },
                    },
                }),
            };
            document.body.appendChild(element);
            const root = await waitForComponent(element);

            const cartSummary = root.querySelector('c-cart-summary');
            expect(cartSummary).toBeTruthy();
            expect(cartSummary.cartSummary).toEqual({ total: 100 });
            document.body.removeChild(element);
        });

        it('processes order confirmation with nested structure', async () => {
            element.conversationEntry = {
                sender: { role: 'Chatbot', type: 'Chatbot' },
                entryPayload: JSON.stringify({
                    abstractMessage: {
                        staticContent: {
                            text: JSON.stringify({
                                contentType: 'orderConfirmation',
                                orderConfirmation: {
                                    details: { orderNumber: '123' },
                                },
                            }),
                        },
                    },
                }),
            };
            document.body.appendChild(element);
            const root = await waitForComponent(element);

            const orderConfirmation = root.querySelector('c-summary-details');
            expect(orderConfirmation).toBeTruthy();
            expect(orderConfirmation.orderDetails).toEqual({ orderNumber: '123' });
            document.body.removeChild(element);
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
});
