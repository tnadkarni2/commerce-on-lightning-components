/*
 * Copyright (c) 2025, salesforce.com, inc.
 * All rights reserved.
 * SPDX-License-Identifier: Apache-2.0
 * For full license text, see the LICENSE file in the repo
 * root or https://opensource.org/licenses/apache-2-0/
 */
import { createElement } from 'lwc';
import ProductDetails from 'c/productDetails';
import { mockProduct as productData } from '../data/mockData';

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

const mockProduct = productData;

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
        const productPrice = element.querySelector('.product-price');
        expect(productPrice).not.toBeNull();
        expect(productPrice.value).toBe(mockProduct.price.currentPrice);
        expect(productPrice.currencyCode).toBe(mockProduct.price.currencyCode);

        // Features
        const features = element.querySelectorAll('.product-feature');
        expect(features.length).toBe(mockProduct.features.length);
        features.forEach((feature, idx) => {
            expect(feature.value).toBe(mockProduct.features[idx]);
        });
    });

    it('renders all product images in the carousel', () => {
        // The getter flattens all images
        const expectedImageCount = mockProduct.productImageGroups[0].images.length;
        const images = element.querySelectorAll('lightning-carousel-image');
        expect(images.length).toBe(expectedImageCount);
    });

    it('fires addtocart event with product and color when Add to Cart is clicked', () => {
        const handler = jest.fn();
        element.addEventListener('addtocart', handler);

        const button = element.querySelector('.button-checkout');
        button.click();

        expect(handler).toHaveBeenCalled();
        expect(handler.mock.calls[0][0].detail).toBe(mockProduct.name);
    });
});

describe('c-product-details negative cases', () => {
    let element;

    const mockProductWithNoImages = {
        ...mockProduct,
        productImageGroups: null,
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

    it('should initialize with quantity minQuantity, decrement button disabled and increment button enabled', () => {
        const quantityValue = element.querySelector('.quantity-value');
        expect(quantityValue.textContent).toBe(mockProduct.quantity.minQuantity);
        const decrementButton = element.querySelector('.quantity-decrement-button');
        expect(decrementButton.disabled).toBe(true);
        const incrementButton = element.querySelector('.quantity-increment-button');
        expect(incrementButton.disabled).toBe(false);
    });

    it('should increment quantity, enable decrement button and enable increment button when increment button is clicked and quantity is greater than minQuantity', async () => {
        let incrementButton = element.querySelector('.quantity-increment-button');
        incrementButton.click();
        await Promise.resolve();
        const quantityValue = element.querySelector('.quantity-value');
        expect(quantityValue.textContent).toBe(
            String(Number(mockProduct.quantity.minQuantity) + Number(mockProduct.quantity.increment))
        );
        const decrementButton = element.querySelector('.quantity-decrement-button');
        expect(decrementButton.disabled).toBe(false);
        incrementButton = element.querySelector('.quantity-increment-button');
        expect(incrementButton.disabled).toBe(false);
    });

    it('should decrement quantity, enable increment button and disable decrement button when quantity is minQuantity + increment and decrement button is clicked', async () => {
        element.quantity = 1;
        let decrementButton = element.querySelector('.quantity-decrement-button');
        decrementButton.click();
        await Promise.resolve();
        const quantityValue = element.querySelector('.quantity-value');
        expect(quantityValue.textContent).toBe(String(1 - Number(mockProduct.quantity.increment)));
        const incrementButton = element.querySelector('.quantity-increment-button');
        expect(incrementButton.disabled).toBe(false);
        decrementButton = element.querySelector('.quantity-decrement-button');
        expect(decrementButton.disabled).toBe(true);
    });

    it('should not allow decrement below minQuantity and disable the button', async () => {
        const decrementButton = element.querySelector('.quantity-decrement-button');
        decrementButton.click();
        await Promise.resolve();
        const quantityValue = element.querySelector('.quantity-value');
        expect(quantityValue.textContent).toBe('0.5');
        expect(decrementButton.disabled).toBe(true);
    });

    it('should not allow increment above max quantity and disable the increment button', async () => {
        element.quantity = Number(mockProduct.quantity.maxQuantity);
        let incrementButton = element.querySelector('.quantity-increment-button');
        incrementButton.click();
        await Promise.resolve();
        const quantityValue = element.querySelector('.quantity-value');
        expect(quantityValue.textContent).toBe(String(Number(mockProduct.quantity.maxQuantity)));
        expect(incrementButton.disabled).toBe(true);
    });
});
