/*
 * Copyright (c) 2025, salesforce.com, inc.
 * All rights reserved.
 * SPDX-License-Identifier: Apache-2.0
 * For full license text, see the LICENSE file in the repo
 * root or https://opensource.org/licenses/apache-2-0/
 */
import { createElement } from 'lwc';
import ProductSummaryComponent from 'c/productSummary';
import { quantityLabelAssistiveText } from '../labels';

const mockItemWithDetails = {
    imageUrl: 'testImageUrl.jpg',
    name: 'Test Product Name',
    variants: [
        { type: 'Color', value: 'Red' },
        { type: 'Size', value: 'Large' },
    ],
    quantity: 2,
    formattedPrice: '$19.99',
};

const mockItemMinimal = {
    imageUrl: 'minimal.png',
    name: 'Minimal Product',
    // variants intentionally missing
    quantity: 1,
    formattedPrice: '$5.00',
};

describe('c-product-summary-component', () => {
    afterEach(() => {
        while (document.body.firstChild) {
            document.body.removeChild(document.body.firstChild);
        }
    });

    /**
     * Creates and appends the c-product-summary-component to the DOM with the given item data.
     * @param {object} itemData - The item data to pass to the component.
     * @returns {Promise<HTMLElement>} A promise that resolves to the component element after it has rendered.
     */
    async function setupComponent(itemData) {
        const element = createElement('c-product-summary-component', {
            is: ProductSummaryComponent,
        });
        element.item = itemData;
        document.body.appendChild(element);
        await Promise.resolve();
        return element;
    }

    it('renders component details correctly with minimal item data (no variants)', async () => {
        const element = await setupComponent(mockItemMinimal);

        // Check image
        const img = element.shadowRoot.querySelector('img');
        expect(img).not.toBeNull();
        expect(img.src).toContain(mockItemMinimal.imageUrl);
        expect(img.alt).toBe(mockItemMinimal.name);

        // Check name
        const nameDiv = element.shadowRoot.querySelector('.item-name');
        expect(nameDiv).not.toBeNull();
        expect(nameDiv.textContent).toBe(mockItemMinimal.name);

        // Check variants (should not be rendered)
        const variantsContainer = element.shadowRoot.querySelector('.item-variants');
        expect(variantsContainer).toBeNull(); // Check the container itself

        // Check quantity
        const quantityDiv = element.shadowRoot.querySelector('.item-quantity');
        expect(quantityDiv).not.toBeNull();
        expect(quantityDiv.textContent).toBe(`${quantityLabelAssistiveText}${mockItemMinimal.quantity}`);

        // Check price
        const priceDiv = element.shadowRoot.querySelector('.item-price');
        expect(priceDiv).not.toBeNull();
        expect(priceDiv.textContent).toBe(mockItemMinimal.formattedPrice);
    });

    it('renders component details correctly with full item data', async () => {
        const element = await setupComponent(mockItemWithDetails);

        // Check image
        const img = element.shadowRoot.querySelector('img');
        expect(img).not.toBeNull();
        expect(img.src).toContain(mockItemWithDetails.imageUrl);
        expect(img.alt).toBe(mockItemWithDetails.name);

        // Check name
        const nameDiv = element.shadowRoot.querySelector('.item-name');
        expect(nameDiv).not.toBeNull();
        expect(nameDiv.textContent).toBe(mockItemWithDetails.name);

        // Check variants
        const variantSpans = element.shadowRoot.querySelectorAll('.facet-item');
        expect(variantSpans.length).toBe(mockItemWithDetails.variants.length);
        expect(variantSpans[0].textContent).toBe(
            `${mockItemWithDetails.variants[0].type}${mockItemWithDetails.variants[0].value}`
        );
        expect(variantSpans[1].textContent).toBe(
            `${mockItemWithDetails.variants[1].type}${mockItemWithDetails.variants[1].value}`
        );

        // Check quantity
        const quantityDiv = element.shadowRoot.querySelector('.item-quantity');
        expect(quantityDiv).not.toBeNull();
        expect(quantityDiv.textContent).toBe(`${quantityLabelAssistiveText}${mockItemWithDetails.quantity}`);

        // Check price
        const priceDiv = element.shadowRoot.querySelector('.item-price');
        expect(priceDiv).not.toBeNull();
        expect(priceDiv.textContent).toBe(mockItemWithDetails.formattedPrice);
    });

    it('handles null or undefined item gracefully', async () => {
        const element = await setupComponent(null);

        // Check that essential elements might be missing or empty
        const img = element.shadowRoot.querySelector('img');
        expect(img).not.toBeNull();
        expect(img.src).toBe(''); // Expect empty src
        expect(img.alt).toBe(''); // Expect empty alt

        const nameDiv = element.shadowRoot.querySelector('.item-name');
        expect(nameDiv).not.toBeNull();
        expect(nameDiv.textContent).toBe(''); // Expect empty name

        const variantsContainer = element.shadowRoot.querySelector('.item-variants');
        expect(variantsContainer).toBeNull(); // No variants expected

        const quantityDiv = element.shadowRoot.querySelector('.item-quantity');
        expect(quantityDiv).not.toBeNull();
        expect(quantityDiv.textContent).toBe(`${quantityLabelAssistiveText}`);

        const priceDiv = element.shadowRoot.querySelector('.item-price');
        expect(priceDiv).not.toBeNull();
        expect(priceDiv.textContent).toBe(''); // Price is undefined
    });

    it('handles undefined item gracefully', async () => {
        const element = await setupComponent(undefined);

        // Check that essential elements might be missing or empty
        const img = element.shadowRoot.querySelector('img');
        expect(img).not.toBeNull();
        expect(img.src).toBe(''); // Expect empty src
        expect(img.alt).toBe(''); // Expect empty alt

        const nameDiv = element.shadowRoot.querySelector('.item-name');
        expect(nameDiv).not.toBeNull();
        expect(nameDiv.textContent).toBe(''); // Expect empty name

        const variantsContainer = element.shadowRoot.querySelector('.item-variants');
        expect(variantsContainer).toBeNull(); // No variants expected

        const quantityDiv = element.shadowRoot.querySelector('.item-quantity');
        expect(quantityDiv).not.toBeNull();
        expect(quantityDiv.textContent).toBe(`${quantityLabelAssistiveText}`);

        const priceDiv = element.shadowRoot.querySelector('.item-price');
        expect(priceDiv).not.toBeNull();
        expect(priceDiv.textContent).toBe(''); // Price is undefined
    });

    it('handles item with empty variants array', async () => {
        const itemWithEmptyVariants = { ...mockItemMinimal, variants: [] };
        const element = await setupComponent(itemWithEmptyVariants);

        // Check variants (should not be rendered)
        const variantsContainer = element.shadowRoot.querySelector('.item-variants');
        expect(variantsContainer).toBeNull();
    });

    it('handles item with non-array variants', async () => {
        const itemWithInvalidVariants = { ...mockItemMinimal, variants: 'not-an-array' };
        const element = await setupComponent(itemWithInvalidVariants);

        // Check variants (should not be rendered)
        const variantsContainer = element.shadowRoot.querySelector('.item-variants');
        expect(variantsContainer).toBeNull();
    });

    it('handles item with null variants', async () => {
        const itemWithNullVariants = { ...mockItemMinimal, variants: null };
        const element = await setupComponent(itemWithNullVariants);

        // Check variants (should not be rendered)
        const variantsContainer = element.shadowRoot.querySelector('.item-variants');
        expect(variantsContainer).toBeNull();
    });

    it('handles missing individual properties gracefully', async () => {
        const itemWithMissingProperties = {
            // imageUrl missing
            // name missing
            variants: [{ type: 'Color', value: 'Blue' }],
            // quantity missing
            // formattedPrice missing
        };
        const element = await setupComponent(itemWithMissingProperties);

        // Check image
        const img = element.shadowRoot.querySelector('img');
        expect(img).not.toBeNull();
        expect(img.src).toBe(''); // Expect empty src
        expect(img.alt).toBe(''); // Expect empty alt

        // Check name
        const nameDiv = element.shadowRoot.querySelector('.item-name');
        expect(nameDiv).not.toBeNull();
        expect(nameDiv.textContent).toBe(''); // Expect empty name

        // Check variants
        const variantSpans = element.shadowRoot.querySelectorAll('.facet-item');
        expect(variantSpans.length).toBe(1);
        expect(variantSpans[0].textContent).toBe('ColorBlue');

        // Check quantity
        const quantityDiv = element.shadowRoot.querySelector('.item-quantity');
        expect(quantityDiv).not.toBeNull();
        expect(quantityDiv.textContent).toBe(`${quantityLabelAssistiveText}`);

        // Check price
        const priceDiv = element.shadowRoot.querySelector('.item-price');
        expect(priceDiv).not.toBeNull();
        expect(priceDiv.textContent).toBe(''); // Price is undefined
    });

    describe('Strikethrough price functionality', () => {
        const mockItemWithOriginalPrice = {
            imageUrl: 'test.jpg',
            name: 'Discounted Product',
            quantity: 1,
            formattedPrice: '$15.99',
            originalSubtotal: 19.99,
            itemSubtotal: 15.99,
            currencyCode: 'USD',
        };

        const mockItemWithoutOriginalPrice = {
            imageUrl: 'test.jpg',
            name: 'Regular Product',
            quantity: 1,
            formattedPrice: '$15.99',
            itemSubtotal: 15.99,
            currencyCode: 'USD',
        };

        const mockItemWithSamePrices = {
            imageUrl: 'test.jpg',
            name: 'Same Price Product',
            quantity: 1,
            formattedPrice: '$15.99',
            originalSubtotal: 15.99,
            itemSubtotal: 15.99,
            currencyCode: 'USD',
        };

        it('displays strikethrough price when originalSubtotal is different from itemSubtotal', async () => {
            const element = await setupComponent(mockItemWithOriginalPrice);

            // Check that price container exists
            const priceContainer = element.shadowRoot.querySelector('.price-container');
            expect(priceContainer).not.toBeNull();

            // Check original price (strikethrough)
            const originalPrice = element.shadowRoot.querySelector('.original-price');
            expect(originalPrice).not.toBeNull();
            expect(originalPrice.textContent).toBe('$19.99');

            // Check current price
            const currentPrice = element.shadowRoot.querySelector('.current-price');
            expect(currentPrice).not.toBeNull();
            expect(currentPrice.textContent).toBe('$15.99');

            // Verify the regular price display is not shown
            const itemPrice = element.shadowRoot.querySelector('.item-price');
            expect(itemPrice.textContent).not.toBe('$15.99'); // Should contain both prices
        });

        it('displays only current price when no originalSubtotal is provided', async () => {
            const element = await setupComponent(mockItemWithoutOriginalPrice);

            // Check that price container does not exist
            const priceContainer = element.shadowRoot.querySelector('.price-container');
            expect(priceContainer).toBeNull();

            // Check that original price elements don't exist
            const originalPrice = element.shadowRoot.querySelector('.original-price');
            expect(originalPrice).toBeNull();

            const currentPrice = element.shadowRoot.querySelector('.current-price');
            expect(currentPrice).toBeNull();

            // Check that regular price is displayed
            const itemPrice = element.shadowRoot.querySelector('.item-price');
            expect(itemPrice.textContent).toBe('$15.99');
        });

        it('displays only current price when originalSubtotal equals itemSubtotal', async () => {
            const element = await setupComponent(mockItemWithSamePrices);

            // Check that price container does not exist (no discount)
            const priceContainer = element.shadowRoot.querySelector('.price-container');
            expect(priceContainer).toBeNull();

            // Check that strikethrough elements don't exist
            const originalPrice = element.shadowRoot.querySelector('.original-price');
            expect(originalPrice).toBeNull();

            const currentPrice = element.shadowRoot.querySelector('.current-price');
            expect(currentPrice).toBeNull();

            // Check that regular price is displayed
            const itemPrice = element.shadowRoot.querySelector('.item-price');
            expect(itemPrice.textContent).toBe('$15.99');
        });

        it('formats original price with correct currency when provided', async () => {
            const itemWithEuroCurrency = {
                ...mockItemWithOriginalPrice,
                currencyCode: 'EUR',
            };
            const element = await setupComponent(itemWithEuroCurrency);

            const originalPrice = element.shadowRoot.querySelector('.original-price');
            expect(originalPrice).not.toBeNull();
            expect(originalPrice.textContent).toBe('€19.99');
        });

        it('uses USD as default currency when currencyCode is not provided', async () => {
            const itemWithoutCurrency = {
                ...mockItemWithOriginalPrice,
            };
            delete itemWithoutCurrency.currencyCode;

            const element = await setupComponent(itemWithoutCurrency);

            const originalPrice = element.shadowRoot.querySelector('.original-price');
            expect(originalPrice).not.toBeNull();
            expect(originalPrice.textContent).toBe('$19.99');
        });

        it('handles zero originalSubtotal correctly', async () => {
            const itemWithZeroOriginal = {
                ...mockItemWithOriginalPrice,
                originalSubtotal: 0,
                itemSubtotal: 15.99,
            };
            const element = await setupComponent(itemWithZeroOriginal);

            // Should show strikethrough since 0 !== 15.99
            const priceContainer = element.shadowRoot.querySelector('.price-container');
            expect(priceContainer).not.toBeNull();

            const originalPrice = element.shadowRoot.querySelector('.original-price');
            expect(originalPrice).not.toBeNull();
            expect(originalPrice.textContent).toBe('$0.00');
        });

        it('handles null originalSubtotal correctly', async () => {
            const itemWithNullOriginal = {
                ...mockItemWithOriginalPrice,
                originalSubtotal: null,
            };
            const element = await setupComponent(itemWithNullOriginal);

            // Should not show strikethrough
            const priceContainer = element.shadowRoot.querySelector('.price-container');
            expect(priceContainer).toBeNull();

            const itemPrice = element.shadowRoot.querySelector('.item-price');
            expect(itemPrice.textContent).toBe('$15.99');
        });

        it('handles undefined originalSubtotal correctly', async () => {
            const itemWithUndefinedOriginal = {
                ...mockItemWithOriginalPrice,
                originalSubtotal: undefined,
            };
            const element = await setupComponent(itemWithUndefinedOriginal);

            // Should not show strikethrough
            const priceContainer = element.shadowRoot.querySelector('.price-container');
            expect(priceContainer).toBeNull();

            const itemPrice = element.shadowRoot.querySelector('.item-price');
            expect(itemPrice.textContent).toBe('$15.99');
        });

        it('handles string originalSubtotal correctly', async () => {
            const itemWithStringOriginal = {
                ...mockItemWithOriginalPrice,
                originalSubtotal: '25.99',
                itemSubtotal: 15.99,
            };
            const element = await setupComponent(itemWithStringOriginal);

            // Should show strikethrough since '25.99' !== 15.99
            const priceContainer = element.shadowRoot.querySelector('.price-container');
            expect(priceContainer).not.toBeNull();

            const originalPrice = element.shadowRoot.querySelector('.original-price');
            expect(originalPrice).not.toBeNull();
            expect(originalPrice.textContent).toBe('$25.99');
        });

        it('handles missing itemSubtotal when originalSubtotal exists', async () => {
            const itemWithMissingItemSubtotal = {
                imageUrl: 'test.jpg',
                name: 'Product with missing itemSubtotal',
                quantity: 1,
                formattedPrice: '$15.99',
                originalSubtotal: 19.99,
                // itemSubtotal missing (undefined)
                currencyCode: 'USD',
            };
            const element = await setupComponent(itemWithMissingItemSubtotal);

            // Should show strikethrough since 19.99 !== undefined
            const priceContainer = element.shadowRoot.querySelector('.price-container');
            expect(priceContainer).not.toBeNull();

            const originalPrice = element.shadowRoot.querySelector('.original-price');
            expect(originalPrice).not.toBeNull();
            expect(originalPrice.textContent).toBe('$19.99');
        });

        it('formats price correctly with different currency codes', async () => {
            const currencyTestCases = [
                { code: 'GBP', expected: '£19.99' },
                { code: 'JPY', expected: '¥20' }, // JPY typically has no decimal places
                { code: 'CAD', expected: 'CA$19.99' },
            ];

            const testPromises = currencyTestCases.map(async (testCase) => {
                const itemWithCurrency = {
                    ...mockItemWithOriginalPrice,
                    currencyCode: testCase.code,
                };
                const element = await setupComponent(itemWithCurrency);

                const originalPrice = element.shadowRoot.querySelector('.original-price');
                expect(originalPrice).not.toBeNull();
                expect(originalPrice.textContent).toBe(testCase.expected);

                // Clean up
                document.body.removeChild(element);
            });

            await Promise.all(testPromises);
        });

        it('handles edge case where both originalSubtotal and itemSubtotal are undefined', async () => {
            const itemWithUndefinedPrices = {
                imageUrl: 'test.jpg',
                name: 'Product with undefined prices',
                quantity: 1,
                formattedPrice: '$15.99',
                // originalSubtotal undefined
                // itemSubtotal undefined
                currencyCode: 'USD',
            };
            const element = await setupComponent(itemWithUndefinedPrices);

            // Should not show strikethrough since undefined === undefined
            const priceContainer = element.shadowRoot.querySelector('.price-container');
            expect(priceContainer).toBeNull();

            const itemPrice = element.shadowRoot.querySelector('.item-price');
            expect(itemPrice.textContent).toBe('$15.99');
        });

        it('handles edge case where both originalSubtotal and itemSubtotal are null', async () => {
            const itemWithNullPrices = {
                imageUrl: 'test.jpg',
                name: 'Product with null prices',
                quantity: 1,
                formattedPrice: '$15.99',
                originalSubtotal: null,
                itemSubtotal: null,
                currencyCode: 'USD',
            };
            const element = await setupComponent(itemWithNullPrices);

            // Should not show strikethrough since null === null
            const priceContainer = element.shadowRoot.querySelector('.price-container');
            expect(priceContainer).toBeNull();

            const itemPrice = element.shadowRoot.querySelector('.item-price');
            expect(itemPrice.textContent).toBe('$15.99');
        });
    });

    describe('Additional edge cases and coverage', () => {
        it('handles variants property correctly when defined vs undefined', async () => {
            // Test with variants defined
            const itemWithVariants = {
                ...mockItemMinimal,
                variants: [{ type: 'Size', value: 'Medium' }],
            };
            const elementWithVariants = await setupComponent(itemWithVariants);

            const variantsContainer = elementWithVariants.shadowRoot.querySelector('.item-variants');
            expect(variantsContainer).not.toBeNull();

            const variantSpans = elementWithVariants.shadowRoot.querySelectorAll('.facet-item');
            expect(variantSpans.length).toBe(1);
            expect(variantSpans[0].textContent).toBe('SizeMedium');

            // Clean up
            document.body.removeChild(elementWithVariants);

            // Test with variants undefined (already tested in other tests, but explicit here)
            const elementWithoutVariants = await setupComponent(mockItemMinimal);
            const noVariantsContainer = elementWithoutVariants.shadowRoot.querySelector('.item-variants');
            expect(noVariantsContainer).toBeNull();
        });

        it('verifies template logic for conditional rendering works correctly', async () => {
            // Test hasStandardPrice logic through template rendering
            const itemWithStandardPrice = {
                imageUrl: 'test.jpg',
                name: 'Product with standard price',
                quantity: 1,
                formattedPrice: '$10.00',
                originalSubtotal: 20.0,
                itemSubtotal: 10.0,
                currencyCode: 'USD',
            };
            const element = await setupComponent(itemWithStandardPrice);

            // Verify hasStandardPrice is working by checking rendered elements
            const priceContainer = element.shadowRoot.querySelector('.price-container');
            expect(priceContainer).not.toBeNull();

            const originalPrice = element.shadowRoot.querySelector('.original-price');
            expect(originalPrice).not.toBeNull();
            expect(originalPrice.textContent).toBe('$20.00');

            const currentPrice = element.shadowRoot.querySelector('.current-price');
            expect(currentPrice).not.toBeNull();
            expect(currentPrice.textContent).toBe('$10.00');
        });

        it('handles Intl.NumberFormat edge cases for currency formatting', async () => {
            // Test with missing currency code - should default to USD
            const itemWithoutCurrency = {
                imageUrl: 'test.jpg',
                name: 'Product without currency',
                quantity: 1,
                formattedPrice: '$15.99',
                originalSubtotal: 19.99,
                itemSubtotal: 15.99,
                // currencyCode intentionally missing
            };

            const element = await setupComponent(itemWithoutCurrency);
            const originalPrice = element.shadowRoot.querySelector('.original-price');
            expect(originalPrice).not.toBeNull();
            expect(originalPrice.textContent).toBe('$19.99'); // Should default to USD

            // Test with null currency code
            const itemWithNullCurrency = {
                ...itemWithoutCurrency,
                currencyCode: null,
            };

            // Clean up previous element
            document.body.removeChild(element);

            const elementWithNull = await setupComponent(itemWithNullCurrency);
            const originalPriceWithNull = elementWithNull.shadowRoot.querySelector('.original-price');
            expect(originalPriceWithNull).not.toBeNull();
            expect(originalPriceWithNull.textContent).toBe('$19.99'); // Should default to USD
        });

        it('verifies component handles rapid property changes correctly', async () => {
            const element = await setupComponent(mockItemWithDetails);

            // Change the item property multiple times
            element.item = mockItemMinimal;
            await Promise.resolve();

            // Verify it updates correctly
            const nameDiv = element.shadowRoot.querySelector('.item-name');
            expect(nameDiv.textContent).toBe(mockItemMinimal.name);

            // Change again to null
            element.item = null;
            await Promise.resolve();

            const updatedNameDiv = element.shadowRoot.querySelector('.item-name');
            expect(updatedNameDiv.textContent).toBe('');
        });
    });

    describe('Facets Handling', () => {
        it('does not render variants container for non-array variants', async () => {
            const itemWithNonArrayVariants = {
                ...mockItemWithDetails,
                variants: 'not-an-array',
            };
            const element = await setupComponent(itemWithNonArrayVariants);

            const variantsContainer = element.shadowRoot.querySelector('.item-variants');
            expect(variantsContainer).toBeNull();
        });

        it('does not render variants container for empty variants array', async () => {
            const itemWithEmptyVariants = {
                ...mockItemWithDetails,
                variants: [],
            };
            const element = await setupComponent(itemWithEmptyVariants);

            const variantsContainer = element.shadowRoot.querySelector('.item-variants');
            expect(variantsContainer).toBeNull();
        });

        it('does not render variants container for undefined variants', async () => {
            const itemWithUndefinedVariants = {
                ...mockItemWithDetails,
                variants: undefined,
            };
            const element = await setupComponent(itemWithUndefinedVariants);

            const variantsContainer = element.shadowRoot.querySelector('.item-variants');
            expect(variantsContainer).toBeNull();
        });

        it('does not render variants container for null variants', async () => {
            const itemWithNullVariants = {
                ...mockItemWithDetails,
                variants: null,
            };
            const element = await setupComponent(itemWithNullVariants);

            const variantsContainer = element.shadowRoot.querySelector('.item-variants');
            expect(variantsContainer).toBeNull();
        });

        it('does not render variants container when item is undefined', async () => {
            const element = await setupComponent(undefined);

            const variantsContainer = element.shadowRoot.querySelector('.item-variants');
            expect(variantsContainer).toBeNull();
        });

        it('does not render variants container when item.variants is undefined', async () => {
            const itemWithoutVariants = {
                ...mockItemWithDetails,
                variants: undefined,
            };
            delete itemWithoutVariants.variants; // Ensure variants is undefined, not just set to undefined
            const element = await setupComponent(itemWithoutVariants);

            const variantsContainer = element.shadowRoot.querySelector('.item-variants');
            expect(variantsContainer).toBeNull();
        });

        it('renders variants container for valid variants array', async () => {
            const itemWithValidVariants = {
                ...mockItemWithDetails,
                variants: [
                    { type: 'Color', value: 'Red' },
                    { type: 'Size', value: 'Large' },
                ],
            };
            const element = await setupComponent(itemWithValidVariants);

            const variantsContainer = element.shadowRoot.querySelector('.item-variants');
            expect(variantsContainer).not.toBeNull();

            const variantSpans = variantsContainer.querySelectorAll('.facet-item');
            expect(variantSpans.length).toBe(2);
            expect(variantSpans[0].textContent).toBe('ColorRed');
            expect(variantSpans[1].textContent).toBe('SizeLarge');
        });
    });

    describe('Price Display', () => {
        it('displays standard price when available and different from current price', async () => {
            const itemWithStandardPrice = {
                ...mockItemWithDetails,
                originalSubtotal: 29.99,
                itemSubtotal: 19.99,
                currencyCode: 'USD',
            };
            const element = await setupComponent(itemWithStandardPrice);

            const priceContainer = element.shadowRoot.querySelector('.price-container');
            expect(priceContainer).not.toBeNull();

            const originalPrice = priceContainer.querySelector('.original-price');
            expect(originalPrice).not.toBeNull();
            expect(originalPrice.textContent).toBe('$29.99');

            const currentPrice = priceContainer.querySelector('.current-price');
            expect(currentPrice).not.toBeNull();
            expect(currentPrice.textContent).toBe('$19.99');
        });

        it('does not display standard price when prices are equal', async () => {
            const itemWithSamePrice = {
                ...mockItemWithDetails,
                originalSubtotal: 19.99,
                itemSubtotal: 19.99,
                currencyCode: 'USD',
            };
            const element = await setupComponent(itemWithSamePrice);

            const priceContainer = element.shadowRoot.querySelector('.price-container');
            expect(priceContainer).toBeNull();

            const priceDiv = element.shadowRoot.querySelector('.item-price');
            expect(priceDiv.textContent).toBe('$19.99');
        });

        it('handles different currency codes', async () => {
            const itemWithEUR = {
                ...mockItemWithDetails,
                originalSubtotal: 29.99,
                itemSubtotal: 19.99,
                currencyCode: 'EUR',
            };
            const element = await setupComponent(itemWithEUR);

            const priceContainer = element.shadowRoot.querySelector('.price-container');
            expect(priceContainer).not.toBeNull();

            const originalPrice = priceContainer.querySelector('.original-price');
            expect(originalPrice.textContent).toBe('€29.99');

            const currentPrice = priceContainer.querySelector('.current-price');
            expect(currentPrice.textContent).toBe('$19.99');
        });

        it('handles missing currency code', async () => {
            const itemWithoutCurrency = {
                ...mockItemWithDetails,
                originalSubtotal: 29.99,
                itemSubtotal: 19.99,
            };
            const element = await setupComponent(itemWithoutCurrency);

            const priceContainer = element.shadowRoot.querySelector('.price-container');
            expect(priceContainer).not.toBeNull();

            const originalPrice = priceContainer.querySelector('.original-price');
            expect(originalPrice.textContent).toBe('$29.99');
        });

        it('handles null standard price', async () => {
            const itemWithNullStandardPrice = {
                ...mockItemWithDetails,
                originalSubtotal: null,
                itemSubtotal: 19.99,
            };
            const element = await setupComponent(itemWithNullStandardPrice);

            const priceContainer = element.shadowRoot.querySelector('.price-container');
            expect(priceContainer).toBeNull();

            const priceDiv = element.shadowRoot.querySelector('.item-price');
            expect(priceDiv.textContent).toBe('$19.99');
        });

        it('handles undefined standard price', async () => {
            const itemWithUndefinedStandardPrice = {
                ...mockItemWithDetails,
                itemSubtotal: 19.99,
            };
            const element = await setupComponent(itemWithUndefinedStandardPrice);

            const priceContainer = element.shadowRoot.querySelector('.price-container');
            expect(priceContainer).toBeNull();

            const priceDiv = element.shadowRoot.querySelector('.item-price');
            expect(priceDiv.textContent).toBe('$19.99');
        });

        it('handles undefined item for price display', async () => {
            const element = await setupComponent(undefined);

            const priceContainer = element.shadowRoot.querySelector('.price-container');
            expect(priceContainer).toBeNull();

            const priceDiv = element.shadowRoot.querySelector('.item-price');
            expect(priceDiv.textContent).toBe('');
        });

        it('handles item with undefined standard price and itemSubtotal', async () => {
            const itemWithUndefinedPrices = {
                ...mockItemWithDetails,
            };
            delete itemWithUndefinedPrices.originalSubtotal;
            delete itemWithUndefinedPrices.itemSubtotal;
            const element = await setupComponent(itemWithUndefinedPrices);

            const priceContainer = element.shadowRoot.querySelector('.price-container');
            expect(priceContainer).toBeNull();

            const priceDiv = element.shadowRoot.querySelector('.item-price');
            expect(priceDiv.textContent).toBe('$19.99');
        });
    });
});
