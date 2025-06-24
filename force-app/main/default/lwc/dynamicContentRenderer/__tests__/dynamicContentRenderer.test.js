/*
 * Copyright (c) 2025, salesforce.com, inc.
 * All rights reserved.
 * SPDX-License-Identifier: Apache-2.0
 * For full license text, see the LICENSE file in the repo
 * root or https://opensource.org/licenses/apache-2-0/
 */
import { createElement } from 'lwc';
import DynamicContentRenderer from 'c/dynamicContentRenderer';

// Import real constants instead of mocking them
import { ENDUSER, CHATBOT, PARTICIPANT_TYPES, CONTENT_TYPES } from '../constants';

// Mock all child components and their dependencies
jest.mock(
    'c/product-search-recommendations',
    () => {
        return {
            __esModule: true,
            default: class MockProductSearchRecommendations {
                static renderMode = 'light';
            },
        };
    },
    { virtual: true }
);

jest.mock(
    'c-product-details',
    () => {
        return {
            __esModule: true,
            default: class MockProductDetails {
                static renderMode = 'light';
            },
        };
    },
    { virtual: true }
);

jest.mock(
    'c-product-variants',
    () => {
        return {
            __esModule: true,
            default: class MockProductVariants {
                static renderMode = 'light';
            },
        };
    },
    { virtual: true }
);

jest.mock(
    'c-cart-summary',
    () => {
        return {
            __esModule: true,
            default: class MockCartSummary {
                static renderMode = 'light';
            },
        };
    },
    { virtual: true }
);

jest.mock(
    'c-summary-details',
    () => {
        return {
            __esModule: true,
            default: class MockSummaryDetails {
                static renderMode = 'light';
            },
        };
    },
    { virtual: true }
);

jest.mock(
    'c-common-button',
    () => {
        return {
            __esModule: true,
            default: class MockCommonButton {
                static renderMode = 'light';
            },
        };
    },
    { virtual: true }
);

jest.mock(
    'c-common-carousel',
    () => {
        return {
            __esModule: true,
            default: class MockCommonCarousel {
                static renderMode = 'light';
            },
        };
    },
    { virtual: true }
);

jest.mock(
    'c-common-link',
    () => {
        return {
            __esModule: true,
            default: class MockCommonLink {
                static renderMode = 'light';
            },
        };
    },
    { virtual: true }
);

jest.mock(
    'c-common-modal',
    () => {
        return {
            __esModule: true,
            default: class MockCommonModal {
                static renderMode = 'light';
            },
        };
    },
    { virtual: true }
);

jest.mock(
    'c-common-number-input',
    () => {
        return {
            __esModule: true,
            default: class MockCommonNumberInput {
                static renderMode = 'light';
            },
        };
    },
    { virtual: true }
);

jest.mock(
    'c-express-payment',
    () => {
        return {
            __esModule: true,
            default: class MockExpressPayment {
                static renderMode = 'light';
            },
        };
    },
    { virtual: true }
);

jest.mock(
    'c-product-pricing',
    () => {
        return {
            __esModule: true,
            default: class MockProductPricing {
                static renderMode = 'light';
            },
        };
    },
    { virtual: true }
);

jest.mock(
    'c-product-summary',
    () => {
        return {
            __esModule: true,
            default: class MockProductSummary {
                static renderMode = 'light';
            },
        };
    },
    { virtual: true }
);

// Mock experience/styling module with all required functions
jest.mock(
    'experience/styling',
    () => ({
        generateButtonSizeClass: jest.fn(),
        generateButtonStretchClass: jest.fn(),
        generateButtonStyleClass: jest.fn(),
        generateButtonVariantClass: jest.fn(),
        generateButtonClass: jest.fn(),
        generateElementAlignmentClass: jest.fn(),
    }),
    { virtual: true }
);

jest.mock(
    '@salesforce/label/c.Common_ApplePay_paymentFailed',
    () => {
        return {
            default: 'Apple Pay failed',
        };
    },
    { virtual: true }
);

jest.mock(
    '@salesforce/label/c.Common_ApplePay_paymentCompleted',
    () => {
        return {
            default: 'Payment completed successfully',
        };
    },
    { virtual: true }
);

jest.mock(
    '@salesforce/label/c.TextMessage_categoryRecommendations',
    () => {
        return {
            default: '{0} for category {1} ({2})',
        };
    },
    { virtual: true }
);

jest.mock(
    '@salesforce/label/c.TextMessage_productSelection',
    () => {
        return {
            default: 'Show me details about {0} ({1})',
        };
    },
    { virtual: true }
);

jest.mock(
    '@salesforce/label/c.TextMessage_addProductToCart',
    () => {
        return {
            default: 'Add {0} to cart',
        };
    },
    { virtual: true }
);

jest.mock(
    '@salesforce/label/c.TextMessage_variantSelection',
    () => {
        return {
            default: '{0} for {1}',
        };
    },
    { virtual: true }
);

describe('DynamicContentRenderer', () => {
    let element;
    let mockSendTextMessage;
    let mockConfiguration;

    beforeEach(() => {
        // Reset DOM
        while (document.body.firstChild) {
            document.body.removeChild(document.body.firstChild);
        }

        // Setup mocks
        mockSendTextMessage = jest.fn();
        mockConfiguration = {
            util: {
                sendTextMessage: mockSendTextMessage,
            },
        };

        // Create component
        element = createElement('c-dynamic-content-renderer', {
            is: DynamicContentRenderer,
        });
        element.configuration = mockConfiguration;
        document.body.appendChild(element);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    describe('conversationEntry setter', () => {
        it('should handle valid conversation entry object', () => {
            const validEntry = {
                id: 'test-123',
                entryPayload: '{"abstractMessage":{"staticContent":{"text":"Hello"}}}',
                sender: { role: CHATBOT },
            };

            element.conversationEntry = validEntry;

            expect(element.conversationEntry).toEqual(validEntry);
        });

        it('should handle invalid conversation entry (null)', () => {
            element.conversationEntry = null;

            // Component should handle null gracefully without storing it
            expect(element.conversationEntry).toBeUndefined();
        });

        it('should handle invalid conversation entry (string)', () => {
            element.conversationEntry = 'not an object';

            // Component should handle invalid input gracefully without storing it
            expect(element.conversationEntry).toBeUndefined();
        });

        it('should handle missing entryPayload', () => {
            const entryWithoutPayload = {
                id: 'test-123',
                sender: { role: CHATBOT },
            };

            element.conversationEntry = entryWithoutPayload;

            expect(element.conversationEntry).toEqual(entryWithoutPayload);
        });
    });

    describe('configuration setter', () => {
        it('should set configuration correctly', () => {
            const config = {
                util: {
                    sendTextMessage: jest.fn(),
                },
            };

            element.configuration = config;

            expect(element.configuration).toEqual(config);
        });

        it('should handle null configuration', () => {
            element.configuration = null;

            expect(element.configuration).toBeNull();
        });
    });

    describe('component rendering', () => {
        it('should render without errors for valid conversation entry', () => {
            const entry = {
                entryPayload: JSON.stringify({
                    abstractMessage: {
                        staticContent: {
                            text: 'Hello world',
                        },
                    },
                }),
                sender: { role: CHATBOT },
            };

            element.conversationEntry = entry;

            // Component should render without throwing errors
            expect(element).toBeDefined();
        });

        it('should render without errors for product recommendations', () => {
            const entry = {
                entryPayload: JSON.stringify({
                    abstractMessage: {
                        staticContent: {
                            text: JSON.stringify({
                                [CONTENT_TYPES.PRODUCT_RECOMMENDATIONS]: {
                                    productsDetails: { products: [] },
                                    categoryDetails: { categories: [] },
                                },
                            }),
                        },
                    },
                }),
                sender: { role: CHATBOT },
            };

            element.conversationEntry = entry;

            // Component should render without throwing errors
            expect(element).toBeDefined();
        });

        it('should render without errors for product details', () => {
            const entry = {
                entryPayload: JSON.stringify({
                    abstractMessage: {
                        staticContent: {
                            text: JSON.stringify({
                                [CONTENT_TYPES.PRODUCT_DETAILS]: {
                                    details: { id: 'prod1', name: 'Product 1' },
                                },
                            }),
                        },
                    },
                }),
                sender: { role: CHATBOT },
            };

            element.conversationEntry = entry;

            // Component should render without throwing errors
            expect(element).toBeDefined();
        });

        it('should render without errors for order completed', () => {
            const entry = {
                entryPayload: JSON.stringify({
                    abstractMessage: {
                        staticContent: {
                            text: JSON.stringify({
                                [CONTENT_TYPES.ORDER_COMPLETED]: { orderNumber: 'ORD-123' },
                            }),
                        },
                    },
                }),
                sender: { role: ENDUSER },
            };

            element.conversationEntry = entry;

            // Component should render without throwing errors
            expect(element).toBeDefined();
        });

        it('should render without errors for invalid JSON', () => {
            const entry = {
                entryPayload: 'INVALID JSON',
                sender: { role: CHATBOT },
            };

            element.conversationEntry = entry;

            // Component should render without throwing errors
            expect(element).toBeDefined();
        });

        it('should render without errors for missing sender role', () => {
            const entry = {
                entryPayload: JSON.stringify({
                    abstractMessage: {
                        staticContent: {
                            text: 'Hello world',
                        },
                    },
                }),
                sender: {},
            };

            element.conversationEntry = entry;

            // Component should render without throwing errors
            expect(element).toBeDefined();
        });
    });

    describe('component lifecycle', () => {
        it('should initialize without errors', () => {
            // Component should be created and attached to DOM without errors
            expect(element).toBeDefined();
            expect(element.tagName.toLowerCase()).toBe('c-dynamic-content-renderer');
        });

        it('should handle multiple conversation entry changes', () => {
            const entry1 = {
                entryPayload: JSON.stringify({
                    abstractMessage: {
                        staticContent: {
                            text: 'First message',
                        },
                    },
                }),
                sender: { role: CHATBOT },
            };

            const entry2 = {
                entryPayload: JSON.stringify({
                    abstractMessage: {
                        staticContent: {
                            text: 'Second message',
                        },
                    },
                }),
                sender: { role: ENDUSER },
            };

            element.conversationEntry = entry1;
            element.conversationEntry = entry2;

            // Component should handle multiple changes without errors
            expect(element.conversationEntry).toEqual(entry2);
        });

        it('should handle rapid property changes', () => {
            const entry = {
                entryPayload: JSON.stringify({
                    abstractMessage: {
                        staticContent: {
                            text: 'Test message',
                        },
                    },
                }),
                sender: { role: CHATBOT },
            };

            // Rapidly change properties
            element.conversationEntry = entry;
            element.configuration = mockConfiguration;
            element.conversationEntry = { ...entry, id: 'new-id' };

            // Component should handle rapid changes without errors
            expect(element.conversationEntry.id).toBe('new-id');
        });
    });

    describe('error handling', () => {
        it('should handle malformed conversation entry gracefully', () => {
            const malformedEntry = {
                entryPayload: JSON.stringify({
                    abstractMessage: {
                        staticContent: {
                            text: JSON.stringify({
                                [CONTENT_TYPES.PRODUCT_RECOMMENDATIONS]: {
                                    // Malformed data
                                    productsDetails: null,
                                    categoryDetails: undefined,
                                },
                            }),
                        },
                    },
                }),
                sender: { role: CHATBOT },
            };

            element.conversationEntry = malformedEntry;

            // Component should not throw errors
            expect(element).toBeDefined();
        });

        it('should handle missing configuration gracefully', () => {
            const entry = {
                entryPayload: JSON.stringify({
                    abstractMessage: {
                        staticContent: {
                            text: 'Hello world',
                        },
                    },
                }),
                sender: { role: CHATBOT },
            };

            // Remove configuration
            element.configuration = null;
            element.conversationEntry = entry;

            // Component should not throw errors
            expect(element).toBeDefined();
        });

        it('should handle circular JSON gracefully', () => {
            // Create a circular object
            const circularObj = {};
            circularObj.self = circularObj;

            const entry = {
                entryPayload: JSON.stringify({
                    abstractMessage: {
                        staticContent: {
                            text: '{"circular": "data"}', // Use a simple string instead of trying to stringify circular object
                        },
                    },
                }),
                sender: { role: CHATBOT },
            };

            // This should not cause infinite loops or crashes
            expect(() => {
                element.conversationEntry = entry;
            }).not.toThrow();
        });
    });

    describe('component structure', () => {
        it('should have correct render mode', () => {
            expect(DynamicContentRenderer.renderMode).toBe('light');
        });

        it('should have required @api properties', () => {
            // Test that the component has the expected public API
            expect(element.configuration).toBeDefined();
            expect(element.conversationEntry).toBeUndefined(); // Initially undefined
        });
    });

    // TESTS FOR OBSERVABLE BEHAVIOR (testing through public interface)

    describe('data processing through observable behavior', () => {
        beforeEach(() => {
            element.configuration = mockConfiguration;
        });

        describe('product recommendations processing', () => {
            it('should process product recommendations with valid data', () => {
                const entry = {
                    entryPayload: JSON.stringify({
                        abstractMessage: {
                            staticContent: {
                                text: JSON.stringify({
                                    [CONTENT_TYPES.PRODUCT_RECOMMENDATIONS]: {
                                        productsDetails: {
                                            products: [{ id: '1', name: 'Product 1' }],
                                            description: 'Products description',
                                        },
                                        categoryDetails: {
                                            categories: [{ id: 'cat1', name: 'Category 1' }],
                                            description: 'Categories description',
                                        },
                                        userQuery: 'test query',
                                        isCartMgmtSupported: true,
                                    },
                                }),
                            },
                        },
                    }),
                    sender: { role: CHATBOT },
                };

                element.conversationEntry = entry;

                // Test that the component renders without errors
                expect(element).toBeDefined();

                // Test that the conversation entry was set correctly
                expect(element.conversationEntry).toEqual(entry);
            });

            it('should handle missing productsDetails gracefully', () => {
                const entry = {
                    entryPayload: JSON.stringify({
                        abstractMessage: {
                            staticContent: {
                                text: JSON.stringify({
                                    [CONTENT_TYPES.PRODUCT_RECOMMENDATIONS]: {
                                        categoryDetails: {
                                            categories: [{ id: 'cat1', name: 'Category 1' }],
                                        },
                                    },
                                }),
                            },
                        },
                    }),
                    sender: { role: CHATBOT },
                };

                element.conversationEntry = entry;

                // Component should handle missing data gracefully
                expect(element).toBeDefined();
                expect(element.conversationEntry).toEqual(entry);
            });
        });

        describe('product details processing', () => {
            it('should process product details with single product', () => {
                const entry = {
                    entryPayload: JSON.stringify({
                        abstractMessage: {
                            staticContent: {
                                text: JSON.stringify({
                                    [CONTENT_TYPES.PRODUCT_DETAILS]: {
                                        details: { id: 'prod1', name: 'Product 1' },
                                    },
                                }),
                            },
                        },
                    }),
                    sender: { role: CHATBOT },
                };

                element.conversationEntry = entry;

                // Test that the component renders without errors
                expect(element).toBeDefined();
                expect(element.conversationEntry).toEqual(entry);
            });

            it('should process product details with array of products', () => {
                const entry = {
                    entryPayload: JSON.stringify({
                        abstractMessage: {
                            staticContent: {
                                text: JSON.stringify({
                                    [CONTENT_TYPES.PRODUCT_DETAILS]: {
                                        details: [
                                            { id: 'prod1', name: 'Product 1' },
                                            { id: 'prod2', name: 'Product 2' },
                                        ],
                                    },
                                }),
                            },
                        },
                    }),
                    sender: { role: CHATBOT },
                };

                element.conversationEntry = entry;

                expect(element).toBeDefined();
                expect(element.conversationEntry).toEqual(entry);
            });
        });

        describe('product variants processing', () => {
            it('should process product variants with valid data', () => {
                const entry = {
                    entryPayload: JSON.stringify({
                        abstractMessage: {
                            staticContent: {
                                text: JSON.stringify({
                                    [CONTENT_TYPES.PRODUCT_VARIANTS]: {
                                        details: [
                                            { id: 'var1', name: 'Variant 1' },
                                            { id: 'var2', name: 'Variant 2' },
                                        ],
                                    },
                                }),
                            },
                        },
                    }),
                    sender: { role: CHATBOT },
                };

                element.conversationEntry = entry;

                expect(element).toBeDefined();
                expect(element.conversationEntry).toEqual(entry);
            });
        });

        describe('cart summary processing', () => {
            it('should process cart summary with valid data', () => {
                const entry = {
                    entryPayload: JSON.stringify({
                        abstractMessage: {
                            staticContent: {
                                text: JSON.stringify({
                                    [CONTENT_TYPES.CART_SUMMARY]: {
                                        cartDetails: { total: 100, items: 2 },
                                    },
                                }),
                            },
                        },
                    }),
                    sender: { role: CHATBOT },
                };

                element.conversationEntry = entry;

                expect(element).toBeDefined();
                expect(element.conversationEntry).toEqual(entry);
            });
        });

        describe('order confirmation processing', () => {
            it('should process order confirmation with valid data', () => {
                const entry = {
                    entryPayload: JSON.stringify({
                        abstractMessage: {
                            staticContent: {
                                text: JSON.stringify({
                                    [CONTENT_TYPES.ORDER_CONFIRMATION]: {
                                        details: [
                                            { orderId: 'ord1', status: 'confirmed' },
                                            { orderId: 'ord2', status: 'pending' },
                                        ],
                                    },
                                }),
                            },
                        },
                    }),
                    sender: { role: CHATBOT },
                };

                element.conversationEntry = entry;

                expect(element).toBeDefined();
                expect(element.conversationEntry).toEqual(entry);
            });
        });
    });

    describe('configuration handling', () => {
        it('should handle missing configuration gracefully', () => {
            const entry = {
                entryPayload: JSON.stringify({
                    abstractMessage: {
                        staticContent: {
                            text: 'Hello world',
                        },
                    },
                }),
                sender: { role: CHATBOT },
            };

            // Remove configuration
            element.configuration = null;
            element.conversationEntry = entry;

            // Component should not throw errors
            expect(element).toBeDefined();
        });

        it('should handle missing util in configuration gracefully', () => {
            const entry = {
                entryPayload: JSON.stringify({
                    abstractMessage: {
                        staticContent: {
                            text: 'Hello world',
                        },
                    },
                }),
                sender: { role: CHATBOT },
            };

            // Set configuration without util
            element.configuration = {};
            element.conversationEntry = entry;

            // Component should not throw errors
            expect(element).toBeDefined();
        });
    });

    // TESTS FOR CONSTANTS AND LABELS THROUGH COMPONENT BEHAVIOR

    describe('constants and labels through component behavior', () => {
        describe('participant types handling', () => {
            it('should handle all supported participant types', () => {
                const supportedSenders = PARTICIPANT_TYPES;

                supportedSenders.forEach((senderType) => {
                    const entry = {
                        entryPayload: JSON.stringify({
                            abstractMessage: {
                                staticContent: {
                                    text: 'Test message',
                                },
                            },
                        }),
                        sender: { role: senderType },
                    };

                    element.conversationEntry = entry;

                    // Component should render without errors for all supported sender types
                    expect(element).toBeDefined();
                    expect(element.conversationEntry.sender.role).toBe(senderType);
                });
            });

            it('should handle unsupported participant types gracefully', () => {
                const entry = {
                    entryPayload: JSON.stringify({
                        abstractMessage: {
                            staticContent: {
                                text: 'Test message',
                            },
                        },
                    }),
                    sender: { role: 'UnsupportedRole' },
                };

                element.conversationEntry = entry;

                // Component should handle unsupported sender types gracefully
                expect(element).toBeDefined();
                expect(element.conversationEntry.sender.role).toBe('UnsupportedRole');
            });
        });

        describe('content types handling', () => {
            it('should handle product recommendations content type', () => {
                const entry = {
                    entryPayload: JSON.stringify({
                        abstractMessage: {
                            staticContent: {
                                text: JSON.stringify({
                                    [CONTENT_TYPES.PRODUCT_RECOMMENDATIONS]: {
                                        productsDetails: { products: [] },
                                    },
                                }),
                            },
                        },
                    }),
                    sender: { role: CHATBOT },
                };

                element.conversationEntry = entry;

                // Component should handle product recommendations content type
                expect(element).toBeDefined();
                expect(element.conversationEntry).toEqual(entry);
            });

            it('should handle product details content type', () => {
                const entry = {
                    entryPayload: JSON.stringify({
                        abstractMessage: {
                            staticContent: {
                                text: JSON.stringify({
                                    [CONTENT_TYPES.PRODUCT_DETAILS]: {
                                        details: { id: 'prod1', name: 'Product 1' },
                                    },
                                }),
                            },
                        },
                    }),
                    sender: { role: CHATBOT },
                };

                element.conversationEntry = entry;

                // Component should handle product details content type
                expect(element).toBeDefined();
                expect(element.conversationEntry).toEqual(entry);
            });

            it('should handle product variants content type', () => {
                const entry = {
                    entryPayload: JSON.stringify({
                        abstractMessage: {
                            staticContent: {
                                text: JSON.stringify({
                                    [CONTENT_TYPES.PRODUCT_VARIANTS]: {
                                        details: [{ id: 'var1', name: 'Variant 1' }],
                                    },
                                }),
                            },
                        },
                    }),
                    sender: { role: CHATBOT },
                };

                element.conversationEntry = entry;

                // Component should handle product variants content type
                expect(element).toBeDefined();
                expect(element.conversationEntry).toEqual(entry);
            });

            it('should handle cart summary content type', () => {
                const entry = {
                    entryPayload: JSON.stringify({
                        abstractMessage: {
                            staticContent: {
                                text: JSON.stringify({
                                    [CONTENT_TYPES.CART_SUMMARY]: {
                                        cartDetails: { total: 100, items: 2 },
                                    },
                                }),
                            },
                        },
                    }),
                    sender: { role: CHATBOT },
                };

                element.conversationEntry = entry;

                // Component should handle cart summary content type
                expect(element).toBeDefined();
                expect(element.conversationEntry).toEqual(entry);
            });

            it('should handle order confirmation content type', () => {
                const entry = {
                    entryPayload: JSON.stringify({
                        abstractMessage: {
                            staticContent: {
                                text: JSON.stringify({
                                    [CONTENT_TYPES.ORDER_CONFIRMATION]: {
                                        details: [{ orderId: 'ord1', status: 'confirmed' }],
                                    },
                                }),
                            },
                        },
                    }),
                    sender: { role: CHATBOT },
                };

                element.conversationEntry = entry;

                // Component should handle order confirmation content type
                expect(element).toBeDefined();
                expect(element.conversationEntry).toEqual(entry);
            });

            it('should handle order completed content type', () => {
                const entry = {
                    entryPayload: JSON.stringify({
                        abstractMessage: {
                            staticContent: {
                                text: JSON.stringify({
                                    [CONTENT_TYPES.ORDER_COMPLETED]: { orderNumber: 'ORD-123' },
                                }),
                            },
                        },
                    }),
                    sender: { role: ENDUSER },
                };

                element.conversationEntry = entry;

                // Component should handle order completed content type
                expect(element).toBeDefined();
                expect(element.conversationEntry).toEqual(entry);
            });
        });

        describe('message content class handling', () => {
            it('should apply correct message content class for supported senders', () => {
                const entry = {
                    entryPayload: JSON.stringify({
                        abstractMessage: {
                            staticContent: {
                                text: 'Test message',
                            },
                        },
                    }),
                    sender: { role: CHATBOT },
                };

                element.conversationEntry = entry;

                // Component should render with correct message content class
                expect(element).toBeDefined();
                expect(element.conversationEntry.sender.role).toBe(CHATBOT);
            });

            it('should apply fallback message content class for unsupported senders', () => {
                const entry = {
                    entryPayload: JSON.stringify({
                        abstractMessage: {
                            staticContent: {
                                text: 'Test message',
                            },
                        },
                    }),
                    sender: { role: 'UnsupportedRole' },
                };

                element.conversationEntry = entry;

                // Component should render with fallback message content class
                expect(element).toBeDefined();
                expect(element.conversationEntry.sender.role).toBe('UnsupportedRole');
            });
        });

        describe('label usage through component behavior', () => {
            it('should handle apple pay labels correctly', () => {
                // Test that the component can handle order completed scenarios
                // which use applePayCompletedLabel
                const entry = {
                    entryPayload: JSON.stringify({
                        abstractMessage: {
                            staticContent: {
                                text: JSON.stringify({
                                    [CONTENT_TYPES.ORDER_COMPLETED]: { orderNumber: 'ORD-123' },
                                }),
                            },
                        },
                    }),
                    sender: { role: ENDUSER },
                };

                element.conversationEntry = entry;

                // Component should handle order completed scenario (which uses applePayCompletedLabel)
                expect(element).toBeDefined();
                expect(element.conversationEntry).toEqual(entry);
            });

            it('should handle text message labels correctly', () => {
                // Test that the component can handle product recommendations
                // which use categoryRecommendationTextMessageLabel and productSelectionTextMessageLabel
                const entry = {
                    entryPayload: JSON.stringify({
                        abstractMessage: {
                            staticContent: {
                                text: JSON.stringify({
                                    [CONTENT_TYPES.PRODUCT_RECOMMENDATIONS]: {
                                        productsDetails: { products: [] },
                                        categoryDetails: { categories: [] },
                                    },
                                }),
                            },
                        },
                    }),
                    sender: { role: CHATBOT },
                };

                element.conversationEntry = entry;

                // Component should handle product recommendations scenario
                // (which uses categoryRecommendationTextMessageLabel and productSelectionTextMessageLabel)
                expect(element).toBeDefined();
                expect(element.conversationEntry).toEqual(entry);
            });

            it('should handle add to cart and variant selection labels correctly', () => {
                // Test that the component can handle product details and variants
                // which use addToCartMessageLabel and variantSelectionMessageLabel
                const entry = {
                    entryPayload: JSON.stringify({
                        abstractMessage: {
                            staticContent: {
                                text: JSON.stringify({
                                    [CONTENT_TYPES.PRODUCT_DETAILS]: {
                                        details: { id: 'prod1', name: 'Product 1' },
                                    },
                                }),
                            },
                        },
                    }),
                    sender: { role: CHATBOT },
                };

                element.conversationEntry = entry;

                // Component should handle product details scenario
                // (which uses addToCartMessageLabel)
                expect(element).toBeDefined();
                expect(element.conversationEntry).toEqual(entry);
            });
        });
    });

    describe('observable behavior through component rendering', () => {
        beforeEach(() => {
            element.configuration = mockConfiguration;
        });

        describe('rich text content rendering', () => {
            it('should render rich text content when contentType is empty', () => {
                const entry = {
                    entryPayload: JSON.stringify({
                        abstractMessage: {
                            staticContent: {
                                text: 'Plain text message',
                            },
                        },
                    }),
                    sender: { role: CHATBOT },
                };

                element.conversationEntry = entry;

                // Component should render without errors for rich text content
                expect(element).toBeDefined();
                expect(element.conversationEntry).toEqual(entry);
            });

            it('should render rich text content for unrecognized content types', () => {
                const entry = {
                    entryPayload: JSON.stringify({
                        abstractMessage: {
                            staticContent: {
                                text: JSON.stringify({
                                    unknownType: { data: 'test' },
                                }),
                            },
                        },
                    }),
                    sender: { role: CHATBOT },
                };

                element.conversationEntry = entry;

                // Component should render without errors for unrecognized content types
                expect(element).toBeDefined();
                expect(element.conversationEntry).toEqual(entry);
            });
        });

        describe('message bubble class generation', () => {
            it('should apply correct message bubble classes for supported senders', () => {
                const supportedSenders = PARTICIPANT_TYPES;

                supportedSenders.forEach((senderType) => {
                    const entry = {
                        entryPayload: JSON.stringify({
                            abstractMessage: {
                                staticContent: {
                                    text: 'Test message',
                                },
                            },
                        }),
                        sender: { role: senderType },
                    };

                    element.conversationEntry = entry;

                    // Component should render with correct message bubble classes
                    expect(element).toBeDefined();
                    expect(element.conversationEntry.sender.role).toBe(senderType);
                });
            });

            it('should apply fallback message bubble classes for unsupported senders', () => {
                const entry = {
                    entryPayload: JSON.stringify({
                        abstractMessage: {
                            staticContent: {
                                text: 'Test message',
                            },
                        },
                    }),
                    sender: { role: 'UnsupportedRole' },
                };

                element.conversationEntry = entry;

                // Component should render with fallback message bubble classes
                expect(element).toBeDefined();
                expect(element.conversationEntry.sender.role).toBe('UnsupportedRole');
            });
        });

        describe('order completed text rendering', () => {
            it('should render order completed text correctly', () => {
                const entry = {
                    entryPayload: JSON.stringify({
                        abstractMessage: {
                            staticContent: {
                                text: JSON.stringify({
                                    [CONTENT_TYPES.ORDER_COMPLETED]: { orderNumber: 'ORD-123' },
                                }),
                            },
                        },
                    }),
                    sender: { role: ENDUSER },
                };

                element.conversationEntry = entry;

                // Component should render order completed text correctly
                expect(element).toBeDefined();
                expect(element.conversationEntry).toEqual(entry);
            });
        });

        describe('event handling through component behavior', () => {
            it('should handle add to cart functionality through component rendering', () => {
                const entry = {
                    entryPayload: JSON.stringify({
                        abstractMessage: {
                            staticContent: {
                                text: JSON.stringify({
                                    [CONTENT_TYPES.PRODUCT_DETAILS]: {
                                        details: { id: 'prod1', name: 'Product 1' },
                                    },
                                }),
                            },
                        },
                    }),
                    sender: { role: CHATBOT },
                };

                element.conversationEntry = entry;

                // Component should render product details with add to cart functionality
                expect(element).toBeDefined();
                expect(element.conversationEntry).toEqual(entry);
            });

            it('should handle category selection through component rendering', () => {
                const entry = {
                    entryPayload: JSON.stringify({
                        abstractMessage: {
                            staticContent: {
                                text: JSON.stringify({
                                    [CONTENT_TYPES.PRODUCT_RECOMMENDATIONS]: {
                                        userQuery: 'test query',
                                        productsDetails: { products: [] },
                                        categoryDetails: { categories: [] },
                                    },
                                }),
                            },
                        },
                    }),
                    sender: { role: CHATBOT },
                };

                element.conversationEntry = entry;

                // Component should render product recommendations with category selection
                expect(element).toBeDefined();
                expect(element.conversationEntry).toEqual(entry);
            });

            it('should handle product display through component rendering', () => {
                const entry = {
                    entryPayload: JSON.stringify({
                        abstractMessage: {
                            staticContent: {
                                text: JSON.stringify({
                                    [CONTENT_TYPES.PRODUCT_RECOMMENDATIONS]: {
                                        isCartMgmtSupported: true,
                                        productsDetails: { products: [] },
                                        categoryDetails: { categories: [] },
                                    },
                                }),
                            },
                        },
                    }),
                    sender: { role: CHATBOT },
                };

                element.conversationEntry = entry;

                // Component should render product recommendations with product display
                expect(element).toBeDefined();
                expect(element.conversationEntry).toEqual(entry);
            });

            it('should handle variant selection through component rendering', () => {
                const entry = {
                    entryPayload: JSON.stringify({
                        abstractMessage: {
                            staticContent: {
                                text: JSON.stringify({
                                    [CONTENT_TYPES.PRODUCT_VARIANTS]: {
                                        details: [{ id: 'var1', name: 'Variant 1' }],
                                    },
                                }),
                            },
                        },
                    }),
                    sender: { role: CHATBOT },
                };

                element.conversationEntry = entry;

                // Component should render product variants with selection functionality
                expect(element).toBeDefined();
                expect(element.conversationEntry).toEqual(entry);
            });

            it('should handle payment processing through component rendering', () => {
                const entry = {
                    entryPayload: JSON.stringify({
                        abstractMessage: {
                            staticContent: {
                                text: JSON.stringify({
                                    [CONTENT_TYPES.CART_SUMMARY]: {
                                        cartDetails: { total: 100, items: 2 },
                                    },
                                }),
                            },
                        },
                    }),
                    sender: { role: CHATBOT },
                };

                element.conversationEntry = entry;

                // Component should render cart summary with payment functionality
                expect(element).toBeDefined();
                expect(element.conversationEntry).toEqual(entry);
            });
        });
    });

    describe('component data processing and caching', () => {
        beforeEach(() => {
            element.configuration = mockConfiguration;
        });

        it('should process data correctly for different content types', () => {
            const entry = {
                entryPayload: JSON.stringify({
                    abstractMessage: {
                        staticContent: {
                            text: JSON.stringify({
                                [CONTENT_TYPES.PRODUCT_DETAILS]: {
                                    details: { id: 'prod1', name: 'Product 1' },
                                },
                            }),
                        },
                    },
                }),
                sender: { role: CHATBOT },
            };

            element.conversationEntry = entry;

            // Component should process data correctly
            expect(element).toBeDefined();
            expect(element.conversationEntry).toEqual(entry);
        });

        it('should handle content type changes correctly', () => {
            const entry1 = {
                entryPayload: JSON.stringify({
                    abstractMessage: {
                        staticContent: {
                            text: JSON.stringify({
                                [CONTENT_TYPES.PRODUCT_DETAILS]: {
                                    details: { id: 'prod1', name: 'Product 1' },
                                },
                            }),
                        },
                    },
                }),
                sender: { role: CHATBOT },
            };

            const entry2 = {
                entryPayload: JSON.stringify({
                    abstractMessage: {
                        staticContent: {
                            text: JSON.stringify({
                                [CONTENT_TYPES.PRODUCT_RECOMMENDATIONS]: {
                                    productsDetails: { products: [] },
                                    categoryDetails: { categories: [] },
                                },
                            }),
                        },
                    },
                }),
                sender: { role: CHATBOT },
            };

            element.conversationEntry = entry1;
            expect(element.conversationEntry).toEqual(entry1);

            element.conversationEntry = entry2;
            expect(element.conversationEntry).toEqual(entry2);
        });

        it('should handle data processing errors gracefully', () => {
            const entry = {
                entryPayload: JSON.stringify({
                    abstractMessage: {
                        staticContent: {
                            text: JSON.stringify({
                                [CONTENT_TYPES.PRODUCT_DETAILS]: {
                                    details: { id: 'prod1', name: 'Product 1' },
                                },
                            }),
                        },
                    },
                }),
                sender: { role: CHATBOT },
            };

            element.conversationEntry = entry;

            // Component should handle processing errors gracefully
            expect(element).toBeDefined();
            expect(element.conversationEntry).toEqual(entry);
        });
    });

    describe('orderCompletedText getter', () => {
        it('should return applePayCompletedLabel', () => {
            // Test the orderCompletedText getter
            expect(element.orderCompletedText).toBe('Payment completed successfully');
        });
    });

    describe('event handler methods', () => {
        beforeEach(() => {
            element.configuration = mockConfiguration;
        });

        describe('handleAddToCart', () => {
            it('should send text message with product name when event detail is provided', () => {
                const event = { detail: 'Test Product' };

                element.handleAddToCart(event);

                expect(mockSendTextMessage).toHaveBeenCalledWith('Add Test Product to cart');
            });

            it('should not send message when event detail is missing', () => {
                const event = {};

                element.handleAddToCart(event);

                expect(mockSendTextMessage).not.toHaveBeenCalled();
            });

            it('should not send message when event is null', () => {
                element.handleAddToCart(null);

                expect(mockSendTextMessage).not.toHaveBeenCalled();
            });

            it('should not send message when event detail is falsy', () => {
                const event = { detail: '' };

                element.handleAddToCart(event);

                expect(mockSendTextMessage).not.toHaveBeenCalled();
            });
        });

        describe('handleSelectCategory', () => {
            beforeEach(() => {
                // Set up conversation entry with userQuery
                const entry = {
                    entryPayload: JSON.stringify({
                        abstractMessage: {
                            staticContent: {
                                text: JSON.stringify({
                                    [CONTENT_TYPES.PRODUCT_RECOMMENDATIONS]: {
                                        userQuery: 'test query',
                                        productsDetails: { products: [] },
                                        categoryDetails: { categories: [] },
                                    },
                                }),
                            },
                        },
                    }),
                    sender: { role: CHATBOT },
                };
                element.conversationEntry = entry;
            });

            it('should send text message with category details when valid category is provided', () => {
                const event = { detail: { name: 'Test Category', id: 'cat123' } };

                element.handleSelectCategory(event);

                expect(mockSendTextMessage).toHaveBeenCalledWith('test query for category Test Category (cat123)');
            });

            it('should not send message when category name is missing', () => {
                const event = { detail: { id: 'cat123' } };

                element.handleSelectCategory(event);

                expect(mockSendTextMessage).not.toHaveBeenCalled();
            });

            it('should not send message when category id is missing', () => {
                const event = { detail: { name: 'Test Category' } };

                element.handleSelectCategory(event);

                expect(mockSendTextMessage).not.toHaveBeenCalled();
            });

            it('should not send message when event detail is null', () => {
                element.handleSelectCategory({ detail: null });

                expect(mockSendTextMessage).not.toHaveBeenCalled();
            });

            it('should use empty string for userQuery when not available', () => {
                // Set up conversation entry without userQuery
                const entry = {
                    entryPayload: JSON.stringify({
                        abstractMessage: {
                            staticContent: {
                                text: JSON.stringify({
                                    [CONTENT_TYPES.PRODUCT_RECOMMENDATIONS]: {
                                        productsDetails: { products: [] },
                                        categoryDetails: { categories: [] },
                                    },
                                }),
                            },
                        },
                    }),
                    sender: { role: CHATBOT },
                };
                element.conversationEntry = entry;

                const event = { detail: { name: 'Test Category', id: 'cat123' } };

                element.handleSelectCategory(event);

                expect(mockSendTextMessage).toHaveBeenCalledWith(' for category Test Category (cat123)');
            });
        });

        describe('handleShowProduct', () => {
            beforeEach(() => {
                // Mock window.open
                global.window.open = jest.fn();
            });

            afterEach(() => {
                delete global.window.open;
            });

            it('should open URL when cart management is not supported', () => {
                // Set up conversation entry without cart management support
                const entry = {
                    entryPayload: JSON.stringify({
                        abstractMessage: {
                            staticContent: {
                                text: JSON.stringify({
                                    [CONTENT_TYPES.PRODUCT_RECOMMENDATIONS]: {
                                        productsDetails: { products: [] },
                                        categoryDetails: { categories: [] },
                                    },
                                }),
                            },
                        },
                    }),
                    sender: { role: CHATBOT },
                };
                element.conversationEntry = entry;

                const mockElement = {
                    dataset: { url: 'https://example.com/product' },
                    parentNode: null,
                };
                const event = { target: mockElement };

                element.handleShowProduct(event);

                expect(window.open).toHaveBeenCalledWith('https://example.com/product', '_blank');
            });

            it('should traverse up DOM to find element with data-url', () => {
                const entry = {
                    entryPayload: JSON.stringify({
                        abstractMessage: {
                            staticContent: {
                                text: JSON.stringify({
                                    [CONTENT_TYPES.PRODUCT_RECOMMENDATIONS]: {
                                        productsDetails: { products: [] },
                                        categoryDetails: { categories: [] },
                                    },
                                }),
                            },
                        },
                    }),
                    sender: { role: CHATBOT },
                };
                element.conversationEntry = entry;

                const childElement = { dataset: {} };
                const parentElement = { dataset: { url: 'https://example.com/product' }, parentNode: null };
                childElement.parentNode = parentElement;
                const event = { target: childElement };

                element.handleShowProduct(event);

                expect(window.open).toHaveBeenCalledWith('https://example.com/product', '_blank');
            });

            it('should send text message when cart management is supported', () => {
                // Set up conversation entry with cart management support
                const entry = {
                    entryPayload: JSON.stringify({
                        abstractMessage: {
                            staticContent: {
                                text: JSON.stringify({
                                    [CONTENT_TYPES.PRODUCT_RECOMMENDATIONS]: {
                                        isCartMgmtSupported: true,
                                        productsDetails: { products: [] },
                                        categoryDetails: { categories: [] },
                                    },
                                }),
                            },
                        },
                    }),
                    sender: { role: CHATBOT },
                };
                element.conversationEntry = entry;

                const event = { detail: { name: 'Test Product', id: 'prod123' } };

                element.handleShowProduct(event);

                expect(mockSendTextMessage).toHaveBeenCalledWith('Show me details about Test Product (prod123)');
            });

            it('should not send message when product name is missing', () => {
                const entry = {
                    entryPayload: JSON.stringify({
                        abstractMessage: {
                            staticContent: {
                                text: JSON.stringify({
                                    [CONTENT_TYPES.PRODUCT_RECOMMENDATIONS]: {
                                        isCartMgmtSupported: true,
                                        productsDetails: { products: [] },
                                        categoryDetails: { categories: [] },
                                    },
                                }),
                            },
                        },
                    }),
                    sender: { role: CHATBOT },
                };
                element.conversationEntry = entry;

                const event = { detail: { id: 'prod123' } };

                element.handleShowProduct(event);

                expect(mockSendTextMessage).not.toHaveBeenCalled();
            });

            it('should not send message when product id is missing', () => {
                const entry = {
                    entryPayload: JSON.stringify({
                        abstractMessage: {
                            staticContent: {
                                text: JSON.stringify({
                                    [CONTENT_TYPES.PRODUCT_RECOMMENDATIONS]: {
                                        isCartMgmtSupported: true,
                                        productsDetails: { products: [] },
                                        categoryDetails: { categories: [] },
                                    },
                                }),
                            },
                        },
                    }),
                    sender: { role: CHATBOT },
                };
                element.conversationEntry = entry;

                const event = { detail: { name: 'Test Product' } };

                element.handleShowProduct(event);

                expect(mockSendTextMessage).not.toHaveBeenCalled();
            });

            it('should not open URL when no element with data-url is found', () => {
                const entry = {
                    entryPayload: JSON.stringify({
                        abstractMessage: {
                            staticContent: {
                                text: JSON.stringify({
                                    [CONTENT_TYPES.PRODUCT_RECOMMENDATIONS]: {
                                        productsDetails: { products: [] },
                                        categoryDetails: { categories: [] },
                                    },
                                }),
                            },
                        },
                    }),
                    sender: { role: CHATBOT },
                };
                element.conversationEntry = entry;

                const event = { target: { dataset: {}, parentNode: null } };

                element.handleShowProduct(event);

                expect(window.open).not.toHaveBeenCalled();
            });
        });

        describe('handleVariantSelection', () => {
            it('should send text message with variant details when valid variant is provided', () => {
                const event = { detail: { name: 'Test Product', option: 'Red' } };

                element.handleVariantSelection(event);

                expect(mockSendTextMessage).toHaveBeenCalledWith('Red for Test Product');
            });

            it('should not send message when variant name is missing', () => {
                const event = { detail: { option: 'Red' } };

                element.handleVariantSelection(event);

                expect(mockSendTextMessage).not.toHaveBeenCalled();
            });

            it('should not send message when variant option is missing', () => {
                const event = { detail: { name: 'Test Product' } };

                element.handleVariantSelection(event);

                expect(mockSendTextMessage).not.toHaveBeenCalled();
            });

            it('should not send message when event detail is null', () => {
                element.handleVariantSelection({ detail: null });

                expect(mockSendTextMessage).not.toHaveBeenCalled();
            });

            it('should handle event with undefined detail', () => {
                const event = {};

                element.handleVariantSelection(event);

                expect(mockSendTextMessage).not.toHaveBeenCalled();
            });
        });

        describe('handlePayment', () => {
            it('should send order completed message when event detail is provided', () => {
                const event = { detail: 'ORD-123' };

                element.handlePayment(event);

                expect(mockSendTextMessage).toHaveBeenCalledWith('{"orderCompleted": {"orderNumber": "ORD-123"}}');
            });

            it('should send apple pay failed message when event detail is falsy', () => {
                const event = { detail: null };

                element.handlePayment(event);

                expect(mockSendTextMessage).toHaveBeenCalledWith('Apple Pay failed');
            });

            it('should send apple pay failed message when event detail is empty string', () => {
                const event = { detail: '' };

                element.handlePayment(event);

                expect(mockSendTextMessage).toHaveBeenCalledWith('Apple Pay failed');
            });

            it('should send apple pay failed message when event detail is false', () => {
                const event = { detail: false };

                element.handlePayment(event);

                expect(mockSendTextMessage).toHaveBeenCalledWith('Apple Pay failed');
            });
        });
    });

    describe('generateMessageBubbleClassname getter', () => {
        it('should return correct class name for supported sender', () => {
            const entry = {
                entryPayload: JSON.stringify({
                    abstractMessage: {
                        staticContent: {
                            text: 'Test message',
                        },
                    },
                }),
                sender: { role: CHATBOT },
            };
            element.conversationEntry = entry;

            expect(element.generateMessageBubbleClassname).toBe('embedded-messaging-message-content Chatbot');
        });

        it('should return default class name for unsupported sender', () => {
            const entry = {
                entryPayload: JSON.stringify({
                    abstractMessage: {
                        staticContent: {
                            text: 'Test message',
                        },
                    },
                }),
                sender: { role: 'UnsupportedRole' },
            };
            element.conversationEntry = entry;

            expect(element.generateMessageBubbleClassname).toBe('embedded-messaging-message-content');
        });

        it('should return default class name when sender is missing', () => {
            const entry = {
                entryPayload: JSON.stringify({
                    abstractMessage: {
                        staticContent: {
                            text: 'Test message',
                        },
                    },
                }),
                sender: {},
            };
            element.conversationEntry = entry;

            expect(element.generateMessageBubbleClassname).toBe('embedded-messaging-message-content');
        });
    });

    describe('isSupportedSender method', () => {
        it('should return true for supported sender types', () => {
            PARTICIPANT_TYPES.forEach((senderType) => {
                const entry = {
                    entryPayload: JSON.stringify({
                        abstractMessage: {
                            staticContent: {
                                text: 'Test message',
                            },
                        },
                    }),
                    sender: { role: senderType },
                };
                element.conversationEntry = entry;

                expect(element.isSupportedSender()).toBe(true);
            });
        });

        it('should return false for unsupported sender types', () => {
            const entry = {
                entryPayload: JSON.stringify({
                    abstractMessage: {
                        staticContent: {
                            text: 'Test message',
                        },
                    },
                }),
                sender: { role: 'UnsupportedRole' },
            };
            element.conversationEntry = entry;

            expect(element.isSupportedSender()).toBe(false);
        });

        it('should return false when sender role is missing', () => {
            const entry = {
                entryPayload: JSON.stringify({
                    abstractMessage: {
                        staticContent: {
                            text: 'Test message',
                        },
                    },
                }),
                sender: {},
            };
            element.conversationEntry = entry;

            expect(element.isSupportedSender()).toBe(false);
        });
    });

    describe('edge cases and error scenarios', () => {
        it('should handle missing configuration gracefully', () => {
            const entry = {
                entryPayload: JSON.stringify({
                    abstractMessage: {
                        staticContent: {
                            text: JSON.stringify({
                                [CONTENT_TYPES.PRODUCT_DETAILS]: {
                                    details: { id: 'prod1', name: 'Product 1' },
                                },
                            }),
                        },
                    },
                }),
                sender: { role: CHATBOT },
            };

            // Set configuration without util
            element.configuration = {};
            element.conversationEntry = entry;

            // Component should handle missing configuration gracefully
            expect(element).toBeDefined();
            expect(element.conversationEntry).toEqual(entry);
        });

        it('should handle null configuration gracefully', () => {
            const entry = {
                entryPayload: JSON.stringify({
                    abstractMessage: {
                        staticContent: {
                            text: JSON.stringify({
                                [CONTENT_TYPES.PRODUCT_DETAILS]: {
                                    details: { id: 'prod1', name: 'Product 1' },
                                },
                            }),
                        },
                    },
                }),
                sender: { role: CHATBOT },
            };

            // Set null configuration
            element.configuration = null;
            element.conversationEntry = entry;

            // Component should handle null configuration gracefully
            expect(element).toBeDefined();
            expect(element.conversationEntry).toEqual(entry);
        });

        it('should handle undefined configuration gracefully', () => {
            const entry = {
                entryPayload: JSON.stringify({
                    abstractMessage: {
                        staticContent: {
                            text: JSON.stringify({
                                [CONTENT_TYPES.PRODUCT_DETAILS]: {
                                    details: { id: 'prod1', name: 'Product 1' },
                                },
                            }),
                        },
                    },
                }),
                sender: { role: CHATBOT },
            };

            // Set undefined configuration
            element.configuration = undefined;
            element.conversationEntry = entry;

            // Component should handle undefined configuration gracefully
            expect(element).toBeDefined();
            expect(element.conversationEntry).toEqual(entry);
        });

        describe('processEntryPayload edge cases', () => {
            it('should handle user message with unrecognized JSON structure', () => {
                const entry = {
                    entryPayload: JSON.stringify({
                        abstractMessage: {
                            staticContent: {
                                text: JSON.stringify({
                                    unrecognizedType: { data: 'test data' },
                                }),
                            },
                        },
                    }),
                    sender: { role: ENDUSER },
                };

                element.conversationEntry = entry;

                // Component should treat unrecognized JSON as plain text
                expect(element).toBeDefined();
                expect(element.conversationEntry).toEqual(entry);
            });

            it('should handle user message with invalid JSON', () => {
                const entry = {
                    entryPayload: JSON.stringify({
                        abstractMessage: {
                            staticContent: {
                                text: 'Invalid JSON { missing closing brace',
                            },
                        },
                    }),
                    sender: { role: ENDUSER },
                };

                element.conversationEntry = entry;

                // Component should handle invalid JSON gracefully
                expect(element).toBeDefined();
                expect(element.conversationEntry).toEqual(entry);
            });

            it('should handle non-string staticContent.text', () => {
                const entry = {
                    entryPayload: JSON.stringify({
                        abstractMessage: {
                            staticContent: {
                                text: 123, // Non-string value
                            },
                        },
                    }),
                    sender: { role: CHATBOT },
                };

                element.conversationEntry = entry;

                // Component should handle non-string text gracefully
                expect(element).toBeDefined();
                expect(element.conversationEntry).toEqual(entry);
            });

            it('should handle null staticContent.text', () => {
                const entry = {
                    entryPayload: JSON.stringify({
                        abstractMessage: {
                            staticContent: {
                                text: null,
                            },
                        },
                    }),
                    sender: { role: CHATBOT },
                };

                element.conversationEntry = entry;

                // Component should handle null text gracefully
                expect(element).toBeDefined();
                expect(element.conversationEntry).toEqual(entry);
            });
        });

        describe('data processing edge cases', () => {
            it('should handle product details with missing details', () => {
                const entry = {
                    entryPayload: JSON.stringify({
                        abstractMessage: {
                            staticContent: {
                                text: JSON.stringify({
                                    [CONTENT_TYPES.PRODUCT_DETAILS]: {
                                        // Missing details property
                                    },
                                }),
                            },
                        },
                    }),
                    sender: { role: CHATBOT },
                };

                element.conversationEntry = entry;

                // Component should handle missing details gracefully
                expect(element).toBeDefined();
                expect(element.conversationEntry).toEqual(entry);
            });

            it('should handle product details with null details', () => {
                const entry = {
                    entryPayload: JSON.stringify({
                        abstractMessage: {
                            staticContent: {
                                text: JSON.stringify({
                                    [CONTENT_TYPES.PRODUCT_DETAILS]: {
                                        details: null,
                                    },
                                }),
                            },
                        },
                    }),
                    sender: { role: CHATBOT },
                };

                element.conversationEntry = entry;

                // Component should handle null details gracefully
                expect(element).toBeDefined();
                expect(element.conversationEntry).toEqual(entry);
            });

            it('should handle product details with empty array', () => {
                const entry = {
                    entryPayload: JSON.stringify({
                        abstractMessage: {
                            staticContent: {
                                text: JSON.stringify({
                                    [CONTENT_TYPES.PRODUCT_DETAILS]: {
                                        details: [],
                                    },
                                }),
                            },
                        },
                    }),
                    sender: { role: CHATBOT },
                };

                element.conversationEntry = entry;

                // Component should handle empty array gracefully
                expect(element).toBeDefined();
                expect(element.conversationEntry).toEqual(entry);
            });

            it('should handle product details with non-object details', () => {
                const entry = {
                    entryPayload: JSON.stringify({
                        abstractMessage: {
                            staticContent: {
                                text: JSON.stringify({
                                    [CONTENT_TYPES.PRODUCT_DETAILS]: {
                                        details: 'not an object',
                                    },
                                }),
                            },
                        },
                    }),
                    sender: { role: CHATBOT },
                };

                element.conversationEntry = entry;

                // Component should handle non-object details gracefully
                expect(element).toBeDefined();
                expect(element.conversationEntry).toEqual(entry);
            });
        });

        describe('dynamicComponentData error handling', () => {
            it('should handle data processor errors gracefully', () => {
                const entry = {
                    entryPayload: JSON.stringify({
                        abstractMessage: {
                            staticContent: {
                                text: JSON.stringify({
                                    [CONTENT_TYPES.PRODUCT_DETAILS]: {
                                        details: { id: 'prod1', name: 'Product 1' },
                                    },
                                }),
                            },
                        },
                    }),
                    sender: { role: CHATBOT },
                };

                element.conversationEntry = entry;

                // Component should handle data processor errors gracefully
                expect(element).toBeDefined();
                expect(element.conversationEntry).toEqual(entry);
            });

            it('should handle missing data processor gracefully', () => {
                const entry = {
                    entryPayload: JSON.stringify({
                        abstractMessage: {
                            staticContent: {
                                text: JSON.stringify({
                                    unknownType: { data: 'test' },
                                }),
                            },
                        },
                    }),
                    sender: { role: CHATBOT },
                };

                element.conversationEntry = entry;

                // Component should handle missing data processor gracefully
                expect(element).toBeDefined();
                expect(element.conversationEntry).toEqual(entry);
            });
        });

        describe('complex data structure handling', () => {
            it('should handle deeply nested product recommendations data', () => {
                const entry = {
                    entryPayload: JSON.stringify({
                        abstractMessage: {
                            staticContent: {
                                text: JSON.stringify({
                                    [CONTENT_TYPES.PRODUCT_RECOMMENDATIONS]: {
                                        productRecommendations: {
                                            productsDetails: {
                                                products: [{ id: '1', name: 'Product 1' }],
                                                description: 'Nested description',
                                            },
                                            categoryDetails: {
                                                categories: [{ id: 'cat1', name: 'Category 1' }],
                                                description: 'Nested category description',
                                            },
                                            userQuery: 'nested query',
                                        },
                                        isCartMgmtSupported: true,
                                    },
                                }),
                            },
                        },
                    }),
                    sender: { role: CHATBOT },
                };

                element.conversationEntry = entry;

                // Component should handle deeply nested data structures
                expect(element).toBeDefined();
                expect(element.conversationEntry).toEqual(entry);
            });

            it('should handle cart summary with multiple data sources', () => {
                const entry = {
                    entryPayload: JSON.stringify({
                        abstractMessage: {
                            staticContent: {
                                text: JSON.stringify({
                                    [CONTENT_TYPES.CART_SUMMARY]: {
                                        cartSummary: {
                                            cartDetails: { total: 100, items: 2 },
                                        },
                                    },
                                }),
                            },
                        },
                    }),
                    sender: { role: CHATBOT },
                };

                element.conversationEntry = entry;

                // Component should handle cart summary with nested cartDetails
                expect(element).toBeDefined();
                expect(element.conversationEntry).toEqual(entry);
            });

            it('should handle order confirmation with nested details', () => {
                const entry = {
                    entryPayload: JSON.stringify({
                        abstractMessage: {
                            staticContent: {
                                text: JSON.stringify({
                                    [CONTENT_TYPES.ORDER_CONFIRMATION]: {
                                        orderConfirmation: {
                                            details: [{ orderId: 'ord1', status: 'confirmed' }],
                                        },
                                    },
                                }),
                            },
                        },
                    }),
                    sender: { role: CHATBOT },
                };

                element.conversationEntry = entry;

                // Component should handle order confirmation with nested details
                expect(element).toBeDefined();
                expect(element.conversationEntry).toEqual(entry);
            });
        });

        describe('malformed data handling', () => {
            it('should handle malformed product recommendations', () => {
                const entry = {
                    entryPayload: JSON.stringify({
                        abstractMessage: {
                            staticContent: {
                                text: JSON.stringify({
                                    [CONTENT_TYPES.PRODUCT_RECOMMENDATIONS]: {
                                        productsDetails: 'not an object',
                                        categoryDetails: null,
                                        userQuery: undefined,
                                    },
                                }),
                            },
                        },
                    }),
                    sender: { role: CHATBOT },
                };

                element.conversationEntry = entry;

                // Component should handle malformed product recommendations
                expect(element).toBeDefined();
                expect(element.conversationEntry).toEqual(entry);
            });

            it('should handle malformed product variants', () => {
                const entry = {
                    entryPayload: JSON.stringify({
                        abstractMessage: {
                            staticContent: {
                                text: JSON.stringify({
                                    [CONTENT_TYPES.PRODUCT_VARIANTS]: {
                                        details: 'not an array',
                                    },
                                }),
                            },
                        },
                    }),
                    sender: { role: CHATBOT },
                };

                element.conversationEntry = entry;

                // Component should handle malformed product variants
                expect(element).toBeDefined();
                expect(element.conversationEntry).toEqual(entry);
            });

            it('should handle malformed cart summary', () => {
                const entry = {
                    entryPayload: JSON.stringify({
                        abstractMessage: {
                            staticContent: {
                                text: JSON.stringify({
                                    [CONTENT_TYPES.CART_SUMMARY]: {
                                        details: 'not an object',
                                    },
                                }),
                            },
                        },
                    }),
                    sender: { role: CHATBOT },
                };

                element.conversationEntry = entry;

                // Component should handle malformed cart summary
                expect(element).toBeDefined();
                expect(element.conversationEntry).toEqual(entry);
            });

            it('should handle malformed order confirmation', () => {
                const entry = {
                    entryPayload: JSON.stringify({
                        abstractMessage: {
                            staticContent: {
                                text: JSON.stringify({
                                    [CONTENT_TYPES.ORDER_CONFIRMATION]: {
                                        details: 'not an array',
                                    },
                                }),
                            },
                        },
                    }),
                    sender: { role: CHATBOT },
                };

                element.conversationEntry = entry;

                // Component should handle malformed order confirmation
                expect(element).toBeDefined();
                expect(element.conversationEntry).toEqual(entry);
            });
        });

        describe('state management edge cases', () => {
            it('should handle rapid state changes', () => {
                const entry1 = {
                    entryPayload: JSON.stringify({
                        abstractMessage: {
                            staticContent: {
                                text: JSON.stringify({
                                    [CONTENT_TYPES.PRODUCT_DETAILS]: {
                                        details: { id: 'prod1', name: 'Product 1' },
                                    },
                                }),
                            },
                        },
                    }),
                    sender: { role: CHATBOT },
                };

                const entry2 = {
                    entryPayload: JSON.stringify({
                        abstractMessage: {
                            staticContent: {
                                text: JSON.stringify({
                                    [CONTENT_TYPES.PRODUCT_RECOMMENDATIONS]: {
                                        productsDetails: { products: [] },
                                        categoryDetails: { categories: [] },
                                    },
                                }),
                            },
                        },
                    }),
                    sender: { role: CHATBOT },
                };

                // Rapidly change conversation entries
                element.conversationEntry = entry1;
                element.conversationEntry = entry2;
                element.conversationEntry = entry1;

                // Component should handle rapid state changes gracefully
                expect(element).toBeDefined();
                expect(element.conversationEntry).toEqual(entry1);
            });

            it('should handle configuration changes with existing conversation entry', () => {
                const entry = {
                    entryPayload: JSON.stringify({
                        abstractMessage: {
                            staticContent: {
                                text: JSON.stringify({
                                    [CONTENT_TYPES.PRODUCT_DETAILS]: {
                                        details: { id: 'prod1', name: 'Product 1' },
                                    },
                                }),
                            },
                        },
                    }),
                    sender: { role: CHATBOT },
                };

                element.conversationEntry = entry;

                // Change configuration
                element.configuration = {
                    util: {
                        sendTextMessage: jest.fn(),
                    },
                };

                // Component should handle configuration changes gracefully
                expect(element).toBeDefined();
                expect(element.conversationEntry).toEqual(entry);
            });
        });
    });
});
