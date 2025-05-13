import { createElement } from 'lwc';
import DynamicContentRenderer from 'c/dynamicContentRenderer';

describe('c-dynamic-content-renderer', () => {
    let element;
    let mockConfiguration;

    beforeEach(async () => {
        mockConfiguration = {
            util: {
                sendTextMessage: jest.fn()
            }
        };

        element = createElement('c-dynamic-content-renderer', {
            is: DynamicContentRenderer
        });
        element.configuration = mockConfiguration;
        element.conversationEntry = { 
            sender: { role: 'EndUser' }, 
            entryPayload: '' 
        };
        document.body.appendChild(element);
    });

    afterEach(() => {
        document.body.removeChild(element);
        jest.clearAllMocks();
    });

    it('displays rich text content correctly', async () => {
        const conversationEntry = {
            sender: { role: 'Agent' },
            entryPayload: JSON.stringify({
                abstractMessage: {
                    staticContent: {
                        text: 'Hello, this is a test message'
                    }
                }
            })
        };

        element.conversationEntry = conversationEntry;
        await Promise.resolve();

        const richTextElement = element.querySelector('lightning-formatted-rich-text');
        expect(richTextElement).toBeTruthy();
        expect(richTextElement.value).toBe('Hello, this is a test message');
    });

    it('displays product recommendations correctly', async () => {
        const productRecommendationsPayload = {
            contentType: 'productRecommendations',
            productsDetails: {
                products: [
                    { name: 'Product 1', price: 100 },
                    { name: 'Product 2', price: 200 }
                ],
                description: 'Recommended products'
            },
            categoryDetails: {
                categories: [
                    { id: '1', name: 'Category 1' },
                    { id: '2', name: 'Category 2' }
                ],
                description: 'Available categories'
            }
        };

        const conversationEntry = {
            sender: { role: 'Chatbot' },
            entryPayload: JSON.stringify({
                abstractMessage: {
                    staticContent: {
                        text: JSON.stringify(productRecommendationsPayload)
                    }
                }
            })
        };

        element.conversationEntry = conversationEntry;
        await Promise.resolve();

        const productRecommendationsElement = element.querySelector('c-product-search-recommendations');
        expect(productRecommendationsElement).toBeTruthy();
        expect(productRecommendationsElement.productData).toEqual(productRecommendationsPayload.productsDetails.products);
        expect(productRecommendationsElement.categoryData).toEqual(productRecommendationsPayload.categoryDetails.categories);
    });

    it('handles addtocart event correctly', async () => {
        const productRecommendationsPayload = {
            contentType: 'productRecommendations',
            productsDetails: {
                products: [{ id: '1', name: 'Test Product', price: 100 }],
                description: 'Test products'
            }
        };

        element.conversationEntry = {
            sender: { role: 'Chatbot' },
            entryPayload: JSON.stringify({
                abstractMessage: {
                    staticContent: {
                        text: JSON.stringify(productRecommendationsPayload)
                    }
                }
            })
        };
        await Promise.resolve();

        const productRecommendationsElement = element.querySelector('c-product-search-recommendations');
        const event = new CustomEvent('addtocart', {
            detail: { product: { name: 'Test Product' } }
        });

        productRecommendationsElement.dispatchEvent(event);
        await Promise.resolve();

        expect(mockConfiguration.util.sendTextMessage).toHaveBeenCalledWith('Add Test Product to cart');
    });

    it('handles selectcategory event correctly', async () => {
        const productRecommendationsPayload = {
            contentType: 'productRecommendations',
            categoryDetails: {
                categories: [{ id: '1', name: 'Electronics' }],
                description: 'Test categories'
            }
        };

        element.conversationEntry = {
            sender: { role: 'Chatbot' },
            entryPayload: JSON.stringify({
                abstractMessage: {
                    staticContent: {
                        text: JSON.stringify(productRecommendationsPayload)
                    }
                }
            })
        };
        await Promise.resolve();

        const productRecommendationsElement = element.querySelector('c-product-search-recommendations');
        const event = new CustomEvent('selectcategory', {
            detail: 'Electronics'
        });

        productRecommendationsElement.dispatchEvent(event);
        await Promise.resolve();

        expect(mockConfiguration.util.sendTextMessage).toHaveBeenCalledWith('Show more Electronics');
    });

    it('generates correct message bubble classname for supported sender types', async () => {
        const testCases = [
            { role: 'EndUser', expected: 'embedded-messaging-message-content EndUser' },
            { role: 'Agent', expected: 'embedded-messaging-message-content Agent' },
            { role: 'Chatbot', expected: 'embedded-messaging-message-content Chatbot' }
        ];

        for (const testCase of testCases) {
            element.conversationEntry = { 
                sender: { role: testCase.role },
                entryPayload: ''
            };
            await Promise.resolve();
            const div = element.querySelector('div');
            expect(div.className).toContain(testCase.expected);
        }
    });

    it('processes JSON payload correctly', async () => {
        const jsonPayload = {
            abstractMessage: {
                staticContent: {
                    text: 'Test message'
                }
            }
        };

        element.conversationEntry = {
            sender: { role: 'Agent' },
            entryPayload: JSON.stringify(jsonPayload)
        };
        await Promise.resolve();

        const richTextElement = element.querySelector('lightning-formatted-rich-text');
        expect(richTextElement.value).toBe('Test message');
    });

    it('handles malformed JSON gracefully', async () => {
        element.conversationEntry = {
            sender: { role: 'Agent' },
            entryPayload: 'Invalid JSON {'
        };
        await Promise.resolve();

        const richTextElement = element.querySelector('lightning-formatted-rich-text');
        expect(richTextElement.value).toBe('Invalid JSON {');
    });
});
