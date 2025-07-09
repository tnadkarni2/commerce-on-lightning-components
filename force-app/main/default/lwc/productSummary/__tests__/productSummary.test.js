/*
 * Copyright (c) 2025, salesforce.com, inc.
 * All rights reserved.
 * SPDX-License-Identifier: Apache-2.0
 * For full license text, see the LICENSE file in the repo
 * root or https://opensource.org/licenses/apache-2-0/
 */

import { createElement } from 'lwc';
import ProductSummary from 'c/productSummary';

// Mock the quantity label
jest.mock('@salesforce/label/c.Product_quantityLabelText', () => ({ default: 'Qty' }), {
    virtual: true,
});

// Mock formatPrice utility
jest.mock(
    'c/productPricingUtils',
    () => ({
        formatPrice: jest.fn((amount, currencyCode = 'USD') => {
            const formatter = new Intl.NumberFormat('en-US', {
                style: 'currency',
                currency: currencyCode,
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
            });
            return formatter.format(amount);
        }),
    }),
    { virtual: true }
);

const mockItemMinimal = {
    imageUrl: 'minimal.png',
    name: 'Minimal Product',
    quantity: 1,
    formattedPrice: '$5.00',
};

const mockItemWithDetails = {
    imageUrl: 'detailed.png',
    name: 'Detailed Product',
    variants: [
        { type: 'Color', value: 'Blue' },
        { type: 'Size', value: 'Large' },
    ],
    quantity: 2,
    formattedPrice: '$25.00',
};

describe('c-product-summary-component', () => {
    let element;

    beforeEach(() => {
        // Create the component
        element = createElement('c-product-summary', {
            is: ProductSummary,
        });
        document.body.appendChild(element);
    });

    afterEach(() => {
        // Clean up the DOM and reset mocks
        while (document.body.firstChild) {
            document.body.removeChild(document.body.firstChild);
        }
        jest.clearAllMocks();
    });

    it('renders component details correctly with minimal item data (no variants)', async () => {
        element.item = mockItemMinimal;
        await Promise.resolve();

        // Check image
        const img = element.querySelector('img');
        expect(img).not.toBeNull();
        expect(img.src).toContain(mockItemMinimal.imageUrl);
        expect(img.alt).toBe(mockItemMinimal.name);

        // Check name
        const nameDiv = element.querySelector('.item-name');
        expect(nameDiv).not.toBeNull();
        expect(nameDiv.textContent).toBe(mockItemMinimal.name);

        // Check variants (should not be rendered)
        const variantsContainer = element.querySelector('.item-variants');
        expect(variantsContainer).toBeNull();

        // Check quantity
        const quantityDiv = element.querySelector('.item-quantity');
        expect(quantityDiv).not.toBeNull();
        expect(quantityDiv.textContent).toBe(`Qty${mockItemMinimal.quantity}`);

        // Check price
        const priceDiv = element.querySelector('.item-price');
        expect(priceDiv).not.toBeNull();
        expect(priceDiv.textContent).toBe(mockItemMinimal.formattedPrice);
    });

    it('renders component details correctly with full item data', async () => {
        element.item = mockItemWithDetails;
        await Promise.resolve();

        // Check image
        const img = element.querySelector('img');
        expect(img).not.toBeNull();
        expect(img.src).toContain(mockItemWithDetails.imageUrl);
        expect(img.alt).toBe(mockItemWithDetails.name);

        // Check name
        const nameDiv = element.querySelector('.item-name');
        expect(nameDiv).not.toBeNull();
        expect(nameDiv.textContent).toBe(mockItemWithDetails.name);

        // Check variants
        const variantSpans = element.querySelectorAll('.facet-item');
        expect(variantSpans.length).toBe(mockItemWithDetails.variants.length);
        expect(variantSpans[0].textContent).toBe(
            `${mockItemWithDetails.variants[0].type}${mockItemWithDetails.variants[0].value}`
        );
        expect(variantSpans[1].textContent).toBe(
            `${mockItemWithDetails.variants[1].type}${mockItemWithDetails.variants[1].value}`
        );

        // Check quantity
        const quantityDiv = element.querySelector('.item-quantity');
        expect(quantityDiv).not.toBeNull();
        expect(quantityDiv.textContent).toBe(`Qty${mockItemWithDetails.quantity}`);

        // Check price
        const priceDiv = element.querySelector('.item-price');
        expect(priceDiv).not.toBeNull();
        expect(priceDiv.textContent).toBe(mockItemWithDetails.formattedPrice);
    });

    it('handles null or undefined item gracefully', async () => {
        element.item = null;
        await Promise.resolve();

        // Check that essential elements might be missing or empty
        const img = element.querySelector('img');
        expect(img).not.toBeNull();
        expect(img.src).toBe('');
        expect(img.alt).toBe('');

        const nameDiv = element.querySelector('.item-name');
        expect(nameDiv).not.toBeNull();
        expect(nameDiv.textContent).toBe('');

        const variantsContainer = element.querySelector('.item-variants');
        expect(variantsContainer).toBeNull();

        const quantityDiv = element.querySelector('.item-quantity');
        expect(quantityDiv).not.toBeNull();
        expect(quantityDiv.textContent).toBe('Qty');

        const priceDiv = element.querySelector('.item-price');
        expect(priceDiv).not.toBeNull();
        expect(priceDiv.textContent).toBe('');
    });

    it('handles item with empty variants array', async () => {
        element.item = { ...mockItemMinimal, variants: [] };
        await Promise.resolve();

        // Check variants (should not be rendered)
        const variantsContainer = element.querySelector('.item-variants');
        expect(variantsContainer).toBeNull();
    });

    it('handles item with non-array variants', async () => {
        element.item = { ...mockItemMinimal, variants: 'not-an-array' };
        await Promise.resolve();

        // Check variants (should not be rendered)
        const variantsContainer = element.querySelector('.item-variants');
        expect(variantsContainer).toBeNull();
    });

    it('uses variationAttributes labels when available', async () => {
        element.item = {
            ...mockItemWithDetails,
            variants: [
                { type: 'color', value: 'Red' },
                { type: 'size', value: 'Large' },
            ],
            variationAttributes: [
                { id: 'color', label: 'Color Selection' },
                { id: 'size', label: 'Size Selection' },
            ],
        };
        await Promise.resolve();

        const variantSpans = element.querySelectorAll('.facet-item');
        expect(variantSpans.length).toBe(2);
        expect(variantSpans[0].textContent).toBe('Color SelectionRed');
        expect(variantSpans[1].textContent).toBe('Size SelectionLarge');
    });

    it('falls back to variant type when variationAttribute label not found', async () => {
        element.item = {
            ...mockItemWithDetails,
            variants: [
                { type: 'color', value: 'Red' },
                { type: 'material', value: 'Cotton' },
            ],
            variationAttributes: [
                { id: 'color', label: 'Color Selection' },
                // material attribute missing
            ],
        };
        await Promise.resolve();

        const variantSpans = element.querySelectorAll('.facet-item');
        expect(variantSpans.length).toBe(2);
        expect(variantSpans[0].textContent).toBe('Color SelectionRed');
        expect(variantSpans[1].textContent).toBe('materialCotton'); // Falls back to type
    });

    it('displays strikethrough price when originalSubtotal is different from itemSubtotal', async () => {
        element.item = {
            imageUrl: 'test.jpg',
            name: 'Discounted Product',
            quantity: 1,
            formattedPrice: '$15.99',
            originalSubtotal: 19.99,
            itemSubtotal: 15.99,
            currencyCode: 'USD',
        };
        await Promise.resolve();

        // Check that price container exists
        const priceContainer = element.querySelector('.price-container');
        expect(priceContainer).not.toBeNull();

        // Check original price (strikethrough)
        const originalPrice = element.querySelector('.original-price');
        expect(originalPrice).not.toBeNull();
        expect(originalPrice.textContent).toBe('$19.99');

        // Check current price
        const currentPrice = element.querySelector('.current-price');
        expect(currentPrice).not.toBeNull();
        expect(currentPrice.textContent).toBe('$15.99');
    });

    it('displays only current price when no originalSubtotal is provided', async () => {
        element.item = {
            imageUrl: 'test.jpg',
            name: 'Regular Product',
            quantity: 1,
            formattedPrice: '$15.99',
            itemSubtotal: 15.99,
            currencyCode: 'USD',
        };
        await Promise.resolve();

        // Check that price container does not exist
        const priceContainer = element.querySelector('.price-container');
        expect(priceContainer).toBeNull();

        // Check that original price elements don't exist
        const originalPrice = element.querySelector('.original-price');
        expect(originalPrice).toBeNull();

        const currentPrice = element.querySelector('.current-price');
        expect(currentPrice).toBeNull();

        // Check that regular price is displayed
        const itemPrice = element.querySelector('.item-price');
        expect(itemPrice.textContent).toBe('$15.99');
    });

    it('displays only current price when originalSubtotal equals itemSubtotal', async () => {
        element.item = {
            imageUrl: 'test.jpg',
            name: 'Same Price Product',
            quantity: 1,
            formattedPrice: '$15.99',
            originalSubtotal: 15.99,
            itemSubtotal: 15.99,
            currencyCode: 'USD',
        };
        await Promise.resolve();

        // Check that price container does not exist (no discount)
        const priceContainer = element.querySelector('.price-container');
        expect(priceContainer).toBeNull();

        // Check that strikethrough elements don't exist
        const originalPrice = element.querySelector('.original-price');
        expect(originalPrice).toBeNull();

        const currentPrice = element.querySelector('.current-price');
        expect(currentPrice).toBeNull();

        // Check that regular price is displayed
        const itemPrice = element.querySelector('.item-price');
        expect(itemPrice.textContent).toBe('$15.99');
    });

    it('formats original price with correct currency when provided', async () => {
        element.item = {
            imageUrl: 'test.jpg',
            name: 'Discounted Product',
            quantity: 1,
            formattedPrice: '$15.99',
            originalSubtotal: 19.99,
            itemSubtotal: 15.99,
            currencyCode: 'EUR',
        };
        await Promise.resolve();

        const originalPrice = element.querySelector('.original-price');
        expect(originalPrice).not.toBeNull();
        expect(originalPrice.textContent).toBe('€19.99');
    });

    it('uses USD as default currency when currencyCode is not provided', async () => {
        element.item = {
            imageUrl: 'test.jpg',
            name: 'Discounted Product',
            quantity: 1,
            formattedPrice: '$15.99',
            originalSubtotal: 19.99,
            itemSubtotal: 15.99,
        };
        await Promise.resolve();

        const originalPrice = element.querySelector('.original-price');
        expect(originalPrice).not.toBeNull();
        expect(originalPrice.textContent).toBe('$19.99');
    });

    describe('VariationAttributes Mapping', () => {
        it('maps variant types to labels using variationAttributes', async () => {
            const itemWithVariationAttributes = {
                ...mockItemWithDetails,
                variants: [
                    { type: 'color_id', value: 'red' },
                    { type: 'size_id', value: 'large' },
                ],
                variationAttributes: [
                    { id: 'color_id', label: 'Color' },
                    { id: 'size_id', label: 'Size' },
                ],
            };
            element.item = itemWithVariationAttributes;
            await Promise.resolve();

            const variantsContainer = element.querySelector('.item-variants');
            expect(variantsContainer).not.toBeNull();

            const variantSpans = variantsContainer.querySelectorAll('.facet-item');
            expect(variantSpans.length).toBe(2);
            expect(variantSpans[0].textContent).toBe('Colorred');
            expect(variantSpans[1].textContent).toBe('Sizelarge');
        });

        it('falls back to variant type when no matching variationAttribute found', async () => {
            const itemWithPartialMapping = {
                ...mockItemWithDetails,
                variants: [
                    { type: 'color_id', value: 'blue' },
                    { type: 'unknown_type', value: 'test' },
                ],
                variationAttributes: [
                    { id: 'color_id', label: 'Color' },
                    // no mapping for 'unknown_type'
                ],
            };
            element.item = itemWithPartialMapping;
            await Promise.resolve();

            const variantSpans = element.querySelectorAll('.facet-item');
            expect(variantSpans.length).toBe(2);
            expect(variantSpans[0].textContent).toBe('Colorblue');
            expect(variantSpans[1].textContent).toBe('unknown_typetest'); // Falls back to type
        });

        it('handles null variationAttributes', async () => {
            const itemWithNullVariationAttributes = {
                ...mockItemWithDetails,
                variants: [{ type: 'Color', value: 'Green' }],
                variationAttributes: null,
            };
            element.item = itemWithNullVariationAttributes;
            await Promise.resolve();

            const variantSpans = element.querySelectorAll('.facet-item');
            expect(variantSpans.length).toBe(1);
            expect(variantSpans[0].textContent).toBe('ColorGreen'); // Uses original type
        });

        it('handles undefined variationAttributes', async () => {
            const itemWithUndefinedVariationAttributes = {
                ...mockItemWithDetails,
                variants: [{ type: 'Material', value: 'Cotton' }],
                // variationAttributes intentionally undefined
            };
            element.item = itemWithUndefinedVariationAttributes;
            await Promise.resolve();

            const variantSpans = element.querySelectorAll('.facet-item');
            expect(variantSpans.length).toBe(1);
            expect(variantSpans[0].textContent).toBe('MaterialCotton'); // Uses original type
        });

        it('handles non-array variationAttributes', async () => {
            const itemWithInvalidVariationAttributes = {
                ...mockItemWithDetails,
                variants: [{ type: 'Style', value: 'Casual' }],
                variationAttributes: 'not-an-array',
            };
            element.item = itemWithInvalidVariationAttributes;
            await Promise.resolve();

            const variantSpans = element.querySelectorAll('.facet-item');
            expect(variantSpans.length).toBe(1);
            expect(variantSpans[0].textContent).toBe('StyleCasual'); // Uses original type
        });

        it('handles empty variationAttributes array', async () => {
            const itemWithEmptyVariationAttributes = {
                ...mockItemWithDetails,
                variants: [{ type: 'Brand', value: 'TestBrand' }],
                variationAttributes: [],
            };
            element.item = itemWithEmptyVariationAttributes;
            await Promise.resolve();

            const variantSpans = element.querySelectorAll('.facet-item');
            expect(variantSpans.length).toBe(1);
            expect(variantSpans[0].textContent).toBe('BrandTestBrand'); // Uses original type
        });

        it('handles variationAttributes with missing id or label properties', async () => {
            const itemWithMalformedAttributes = {
                ...mockItemWithDetails,
                variants: [
                    { type: 'test_id', value: 'value1' },
                    { type: 'other_id', value: 'value2' },
                ],
                variationAttributes: [
                    { id: 'test_id' }, // missing label
                    { label: 'Other' }, // missing id
                    { id: null, label: 'Invalid' }, // null id
                    { id: 'test_id', label: null }, // null label
                ],
            };
            element.item = itemWithMalformedAttributes;
            await Promise.resolve();

            const variantSpans = element.querySelectorAll('.facet-item');
            expect(variantSpans.length).toBe(2);
            // Should fall back to original type for both since mappings are invalid
            expect(variantSpans[0].textContent).toBe('test_idvalue1');
            expect(variantSpans[1].textContent).toBe('other_idvalue2');
        });

        it('handles complex mapping scenario with multiple variants and attributes', async () => {
            const itemWithComplexMapping = {
                ...mockItemWithDetails,
                variants: [
                    { type: 'color_attr', value: 'red' },
                    { type: 'size_attr', value: 'xl' },
                    { type: 'material_attr', value: 'cotton' },
                    { type: 'unmapped_type', value: 'unmapped_value' },
                ],
                variationAttributes: [
                    { id: 'color_attr', label: 'Product Color' },
                    { id: 'size_attr', label: 'Size Option' },
                    { id: 'material_attr', label: 'Fabric Type' },
                    // no mapping for 'unmapped_type'
                ],
            };
            element.item = itemWithComplexMapping;
            await Promise.resolve();

            const variantSpans = element.querySelectorAll('.facet-item');
            expect(variantSpans.length).toBe(4);
            expect(variantSpans[0].textContent).toBe('Product Colorred');
            expect(variantSpans[1].textContent).toBe('Size Optionxl');
            expect(variantSpans[2].textContent).toBe('Fabric Typecotton');
            expect(variantSpans[3].textContent).toBe('unmapped_typeunmapped_value');
        });
    });
    it('should trigger formattedStandardPrice getter when hasStandardPrice is true', async () => {
        const itemWithStandardPrice = {
            imageUrl: 'test.jpg',
            name: 'Test Product',
            quantity: 1,
            formattedPrice: '$19.99',
            originalSubtotal: 29.99, // Valid standard price - different from itemSubtotal
            itemSubtotal: 19.99, // Different from originalSubtotal, so hasStandardPrice = true
            currencyCode: 'USD',
        };

        element.item = itemWithStandardPrice;
        await Promise.resolve();

        // When hasStandardPrice is true, the template renders both prices
        // This triggers the formattedStandardPrice getter, executing the .format() call
        const priceContainer = element.querySelector('.price-container');
        expect(priceContainer).not.toBeNull();

        const originalPriceElement = element.querySelector('.original-price');
        expect(originalPriceElement).not.toBeNull();

        // Verify that the .format() call was executed and returned a formatted price
        expect(originalPriceElement.textContent).toBe('$29.99');

        const currentPrice = element.querySelector('.current-price');
        expect(currentPrice.textContent).toBe('$19.99');
    });
});
