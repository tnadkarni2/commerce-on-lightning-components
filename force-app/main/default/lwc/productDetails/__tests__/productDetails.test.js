/*
 * Copyright (c) 2025, salesforce.com, inc.
 * All rights reserved.
 * SPDX-License-Identifier: Apache-2.0
 * For full license text, see the LICENSE file in the repo
 * root or https://opensource.org/licenses/apache-2-0/
 */
import { createElement } from 'lwc';
import ProductDetails from 'c/productDetails';

jest.mock(
    'experience/styling',
    () => ({
        generateButtonSizeClass: jest.fn(() => 'mock-size'),
        generateButtonStretchClass: jest.fn(() => 'mock-stretch'),
        generateButtonStyleClass: jest.fn(() => 'mock-style'),
        generateElementAlignmentClass: jest.fn(() => 'mock-alignment'),
    }),
    { virtual: true }
);

const mockProduct = {
    title: 'Pleated Jacket',
    description:
        'Time to update your assortment with this great suit jacket. You will love its easy fit and classic look.',
    images: {
        Black: [
            'https://www.phased-launch-testing.com/on/demandware.static/-/Sites-apparel-m-catalog/default/dwc841dfa6/images/large/PG.10245334.JJ169XX.PZ.jpg',
            'https://www.phased-launch-testing.com/on/demandware.static/-/Sites-apparel-m-catalog/default/dwc431d9a7/images/large/PG.10245334.JJ169XX.BZ.jpg',
        ],
        White: [
            'https://www.phased-launch-testing.com/on/demandware.static/-/Sites-apparel-m-catalog/default/dw7e687d4f/images/large/PG.10245334.JJI15XX.PZ.jpg',
            'https://www.phased-launch-testing.com/on/demandware.static/-/Sites-apparel-m-catalog/default/dw59f523a2/images/large/PG.10245334.JJI15XX.BZ.jpg',
        ],
    },
    features: ['Easy fit', 'Classic look', 'Great suit jacket'],
    price: '$139.00',
    currencyCode: 'USD',
};

describe('c-product-details positive cases', () => {
    let element;

    beforeEach(() => {
        element = createElement('c-product-details', {
            is: ProductDetails,
        });
        element.product = mockProduct;
        document.body.appendChild(element);
    });

    afterEach(() => {
        while (document.body.firstChild) {
            document.body.removeChild(document.body.firstChild);
        }
    });

    it('renders product title, description, price, and features', () => {
        // Title
        const title = element.querySelector('.product-title');
        expect(title).not.toBeNull();
        expect(title.value).toBe(mockProduct.title);

        // Description
        const description = element.querySelector('.product-description');
        expect(description).not.toBeNull();
        expect(description.value).toBe(mockProduct.description);

        // Price
        const price = element.querySelector('.product-price');
        expect(price).not.toBeNull();
        expect(price.value).toBe(mockProduct.price);
        expect(price.currencyCode).toBe(mockProduct.currencyCode);

        // Features
        const features = element.querySelectorAll('.product-feature');
        expect(features.length).toBe(mockProduct.features.length);
        features.forEach((feature, idx) => {
            expect(feature.value).toBe(mockProduct.features[idx]);
        });
    });

    it('renders all product images in the carousel', () => {
        // The getter flattens all images
        const expectedImageCount = Object.values(mockProduct.images).reduce((acc, arr) => acc + arr.length, 0);
        const images = element.querySelectorAll('lightning-carousel-image');
        expect(images.length).toBe(expectedImageCount);
    });

    it('fires addtocart event with product and color when Add to Cart is clicked', () => {
        const handler = jest.fn();
        element.addEventListener('addtocart', handler);

        const button = element.querySelector('.button-checkout');
        button.click();

        expect(handler).toHaveBeenCalled();
        expect(handler.mock.calls[0][0].detail).toBe(mockProduct.title);
    });
});

describe('c-product-details negative cases', () => {
    let element;

    const mockProductWithNoImages = {
        ...mockProduct,
        images: null,
    };

    beforeEach(() => {
        element = createElement('c-product-details', {
            is: ProductDetails,
        });
        element.product = mockProductWithNoImages;
        document.body.appendChild(element);
    });

    afterEach(() => {
        while (document.body.firstChild) {
            document.body.removeChild(document.body.firstChild);
        }
    });

    it('handles product with no images', () => {
        const images = element.querySelectorAll('lightning-carousel-image');
        expect(images.length).toBe(0);
    });
});

describe('c-product-details quantity buttons', () => {
    let element;

    beforeEach(() => {
        element = createElement('c-product-details', {
            is: ProductDetails,
        });
        element.product = mockProduct;
        document.body.appendChild(element);
    });

    afterEach(() => {
        document.body.removeChild(element);
    });

    it('should increment and decrement quantity when increment/decrement is called', async () => {
        // Increment - Quantity should be incremented to 2
        let incrementButton = element.querySelector('.quantity-increment-button');
        incrementButton.click();
        await Promise.resolve();
        let incQuantityValue = element.querySelector('.quantity-value');
        expect(incQuantityValue.textContent).toBe('2');

        // Decrement - Quantity should be decremented to 1
        let decrementButton = element.querySelector('.quantity-decrement-button');
        decrementButton.click();
        await Promise.resolve();
        let decQuantityValue = element.querySelector('.quantity-value');
        expect(decQuantityValue.textContent).toBe('1');

        // Decrement again - Quantity should remain at 1
        decrementButton = element.querySelector('.quantity-decrement-button');
        decrementButton.click();
        await Promise.resolve();
        let decQuantityValueAgain = element.querySelector('.quantity-value');
        expect(decQuantityValueAgain.textContent).toBe('1');

        // Decrement button should be disabled when quantity is 1
        decrementButton = element.querySelector('.quantity-decrement-button');
        expect(decrementButton.disabled).toBe(true);

        // Decrement button should be enabled when quantity is > 1
        incrementButton = element.querySelector('.quantity-increment-button');
        incrementButton.click();
        await Promise.resolve();
        incQuantityValue = element.querySelector('.quantity-value');
        expect(incQuantityValue.textContent).toBe('2');
        decrementButton = element.querySelector('.quantity-decrement-button');
        expect(decrementButton.disabled).toBe(false);
    });
});
