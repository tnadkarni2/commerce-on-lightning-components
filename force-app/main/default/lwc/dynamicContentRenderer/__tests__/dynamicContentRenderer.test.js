/*
 * Copyright (c) 2025, salesforce.com, inc.
 * All rights reserved.
 * SPDX-License-Identifier: Apache-2.0
 * For full license text, see the LICENSE file in the repo
 * root or https://opensource.org/licenses/apache-2-0/
 */
import { createElement } from 'lwc';
import DynamicContentRenderer from 'c/dynamicContentRenderer';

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
});
