/*
 * Copyright (c) 2025, salesforce.com, inc.
 * All rights reserved.
 * SPDX-License-Identifier: Apache-2.0
 * For full license text, see the LICENSE file in the repo
 * root or https://opensource.org/licenses/apache-2-0/
 */
import { createElement } from 'lwc';
import ProductSummaryComponent from 'c/productSummary';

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
        expect(quantityDiv.textContent).toBe(`c.Product_quantityLabel${mockItemWithDetails.quantity}`);

        // Check price
        const priceDiv = element.shadowRoot.querySelector('.item-price');
        expect(priceDiv).not.toBeNull();
        expect(priceDiv.textContent).toBe(mockItemWithDetails.formattedPrice);
    });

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
        expect(quantityDiv.textContent).toBe(`c.Product_quantityLabel${mockItemMinimal.quantity}`);

        // Check price
        const priceDiv = element.shadowRoot.querySelector('.item-price');
        expect(priceDiv).not.toBeNull();
        expect(priceDiv.textContent).toBe(mockItemMinimal.formattedPrice);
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
        expect(quantityDiv.textContent).toBe('c.Product_quantityLabel'); // Quantity is undefined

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
});
