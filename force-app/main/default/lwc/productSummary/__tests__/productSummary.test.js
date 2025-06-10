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
    facets: [
        { type: 'Color', value: 'Red' },
        { type: 'Size', value: 'Large' },
    ],
    quantity: 2,
    formattedPrice: '$19.99',
};

const mockItemMinimal = {
    imageUrl: 'minimal.png',
    name: 'Minimal Product',
    // facets intentionally missing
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

    it('renders component details correctly with minimal item data (no facets)', async () => {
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

        // Check facets (should not be rendered)
        const facetsContainer = element.shadowRoot.querySelector('.item-variants');
        expect(facetsContainer).toBeNull(); // Check the container itself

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

        // Check facets
        const facetSpans = element.shadowRoot.querySelectorAll('.facet-item');
        expect(facetSpans.length).toBe(mockItemWithDetails.facets.length);
        expect(facetSpans[0].textContent).toBe(
            `${mockItemWithDetails.facets[0].type}${mockItemWithDetails.facets[0].value}`
        );
        expect(facetSpans[1].textContent).toBe(
            `${mockItemWithDetails.facets[1].type}${mockItemWithDetails.facets[1].value}`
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

        const facetsContainer = element.shadowRoot.querySelector('.item-variants');
        expect(facetsContainer).toBeNull(); // No facets expected

        const quantityDiv = element.shadowRoot.querySelector('.item-quantity');
        expect(quantityDiv).not.toBeNull();
        expect(quantityDiv.textContent).toBe(`${quantityLabelAssistiveText}`);

        const priceDiv = element.shadowRoot.querySelector('.item-price');
        expect(priceDiv).not.toBeNull();
        expect(priceDiv.textContent).toBe(''); // Price is undefined
    });

    it('handles item with empty facets array', async () => {
        const itemWithEmptyFacets = { ...mockItemMinimal, facets: [] };
        const element = await setupComponent(itemWithEmptyFacets);

        // Check facets (should not be rendered)
        const facetsContainer = element.shadowRoot.querySelector('.item-variants');
        expect(facetsContainer).toBeNull();
    });

    describe('Strikethrough price functionality', () => {
        const mockItemWithOriginalPrice = {
            imageUrl: 'test.jpg',
            name: 'Discounted Product',
            quantity: 1,
            formattedPrice: '$15.99',
            standardPrice: 19.99,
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
            standardPrice: 15.99,
            itemSubtotal: 15.99,
            currencyCode: 'USD',
        };

        it('displays strikethrough price when standardPrice is different from itemSubtotal', async () => {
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

        it('displays only current price when no standardPrice is provided', async () => {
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

        it('displays only current price when standardPrice equals itemSubtotal', async () => {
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

        it('handles zero standardPrice correctly', async () => {
            const itemWithZeroOriginal = {
                ...mockItemWithOriginalPrice,
                standardPrice: 0,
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

        it('handles null standardPrice correctly', async () => {
            const itemWithNullOriginal = {
                ...mockItemWithOriginalPrice,
                standardPrice: null,
            };
            const element = await setupComponent(itemWithNullOriginal);

            // Should not show strikethrough
            const priceContainer = element.shadowRoot.querySelector('.price-container');
            expect(priceContainer).toBeNull();

            const itemPrice = element.shadowRoot.querySelector('.item-price');
            expect(itemPrice.textContent).toBe('$15.99');
        });
    });
});
