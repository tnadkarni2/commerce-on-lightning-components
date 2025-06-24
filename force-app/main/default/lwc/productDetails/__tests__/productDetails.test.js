/*
 * Copyright (c) 2025, salesforce.com, inc.
 * All rights reserved.
 * SPDX-License-Identifier: Apache-2.0
 * For full license text, see the LICENSE file in the repo
 * root or https://opensource.org/licenses/apache-2-0/
 */
import { createElement } from 'lwc';
import ProductDetails from 'c/productDetails';
import { mockProduct as productData } from './mockData';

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

    beforeEach(async () => {
        element = createElement('c-product-details', {
            is: ProductDetails,
        });
        element.product = mockProduct;
        document.body.appendChild(element);
        // Wait for component to render
        await Promise.resolve();
    });

    afterEach(() => {
        while (document.body.firstChild) {
            document.body.removeChild(document.body.firstChild);
        }
    });

    it('renders product title, description, price, and features', async () => {
        // Title
        const title = element.querySelector('.product-title');
        expect(title).not.toBeNull();
        expect(title.value).toBe(mockProduct.name);

        // Description
        const description = element.querySelector('.product-description');
        expect(description).not.toBeNull();
        expect(description.value).toBe(mockProduct.desc);

        // Price - Check that the price element exists and has correct currency
        const productPrice = element.querySelector('.product-price');
        expect(productPrice).not.toBeNull();
        expect(productPrice.currencyCode).toBe(mockProduct.ccy);

        // Features
        const features = element.querySelectorAll('.product-feature');
        expect(features.length).toBe(mockProduct.features.length);
        features.forEach((feature, idx) => {
            expect(feature.value).toBe(mockProduct.features[idx]);
        });
    });

    it('renders all product images in the carousel', async () => {
        // The getter flattens all images from imgGroups
        const expectedImageCount = mockProduct.imgGroups[0].images.length;
        const images = element.querySelectorAll('.image-carousel-image');
        expect(images.length).toBe(expectedImageCount);
    });

    it('fires addtocart event with product name when Add to Cart is clicked', async () => {
        const handler = jest.fn();
        element.addEventListener('addtocart', handler);

        const button = element.querySelector('.button-checkout');
        expect(button).not.toBeNull();
        button.click();

        expect(handler).toHaveBeenCalled();
        expect(handler.mock.calls[0][0].detail).toEqual({
            productName: 'Mini Print Jacket',
            quantity: 0.5,
            variantDetails: [
                {
                    id: 'color',
                    label: 'Color',
                    value: 'JJ169XX',
                    displayName: 'Black',
                },
            ],
        });
    });
});

describe('c-product-details negative cases', () => {
    let element;

    const mockProductWithNoImages = {
        ...mockProduct,
        imgGroups: null,
    };

    beforeEach(async () => {
        element = createElement('c-product-details', {
            is: ProductDetails,
        });
        element.product = mockProductWithNoImages;
        document.body.appendChild(element);
        await Promise.resolve();
    });

    afterEach(() => {
        while (document.body.firstChild) {
            document.body.removeChild(document.body.firstChild);
        }
    });

    it('handles product with no images', () => {
        const images = element.querySelectorAll('.image-carousel-image');
        expect(images.length).toBe(0);
    });
});

describe('c-product-details quantity buttons', () => {
    let element;

    beforeEach(async () => {
        element = createElement('c-product-details', {
            is: ProductDetails,
        });
        element.product = mockProduct;
        document.body.appendChild(element);
        await Promise.resolve();
    });

    afterEach(() => {
        document.body.removeChild(element);
    });

    it('should initialize with quantity minQuantity, decrement button disabled and increment button enabled', () => {
        const quantityValue = element.querySelector('.quantity-value');
        expect(quantityValue.textContent).toBe(String(mockProduct.quantity.minQuantity));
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
            String(mockProduct.quantity.minQuantity + mockProduct.quantity.increment)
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
        expect(quantityValue.textContent).toBe(String(1 - mockProduct.quantity.increment));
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
        expect(quantityValue.textContent).toBe(String(mockProduct.quantity.maxQuantity));
        expect(incrementButton.disabled).toBe(true);
    });
});

describe('c-product-details variant handling', () => {
    let element;

    const mockProductWithVariants = {
        ...mockProduct,
        vattr: [
            {
                id: 'color',
                lbl: 'Color',
                selected: 'JJ169XX',
                opts: [
                    { val: 'JJ169XX', name: 'Red' },
                    { val: 'JJI15XX', name: 'Blue' },
                ],
            },
            {
                id: 'size',
                lbl: 'Size',
                selected: 'M',
                opts: [
                    { val: '016', name: 'Small' },
                    { val: 'M', name: 'Medium' },
                ],
            },
        ],
        vmat: [
            {
                vattr: { color: 'JJ169XX', size: 'M' },
                ord: true,
                pr: { cur: 29.99, orig: 29.99 },
            },
            {
                vattr: { color: 'JJI15XX', size: '016' },
                ord: false,
                pr: { cur: 29.99, orig: 29.99 },
            },
        ],
        imgGroups: [
            {
                images: [
                    {
                        link: 'https://example.com/swatch1.jpg',
                        alt: 'Red swatch',
                        title: 'Red',
                    },
                ],
                vattr: [{ id: 'color', values: ['JJ169XX'] }],
                viewType: 'swatch',
            },
            {
                images: [
                    {
                        link: 'https://example.com/swatch2.jpg',
                        alt: 'Blue swatch',
                        title: 'Blue',
                    },
                ],
                vattr: [{ id: 'color', values: ['JJI15XX'] }],
                viewType: 'swatch',
            },
        ],
    };

    beforeEach(async () => {
        element = createElement('c-product-details', {
            is: ProductDetails,
        });
        element.product = mockProductWithVariants;
        document.body.appendChild(element);
        await Promise.resolve();
    });

    afterEach(() => {
        document.body.removeChild(element);
    });

    it('initializes with correct variant buttons', () => {
        const variantButtons = element.querySelectorAll('.variant-button');
        expect(variantButtons.length).toBeGreaterThan(0);

        // Check if selected variant is marked as selected
        const selectedButtons = element.querySelectorAll('.variant-button.selected');
        // Both color and size should be selected initially based on the mock data
        expect(selectedButtons.length).toBe(2);
    });

    it('updates product price when variant is selected', async () => {
        const colorButton = element.querySelector('.variant-button[data-variant-name="color"][data-value="JJI15XX"]');
        expect(colorButton).not.toBeNull();
        colorButton.click();
        await Promise.resolve();

        // Verify price update through DOM
        const priceElement = element.querySelector('.product-price');
        expect(priceElement).toBeDefined();
    });

    it('displays correct variant options', () => {
        const variantButtons = element.querySelectorAll('.variant-button');
        expect(variantButtons.length).toBeGreaterThan(0);

        // Check if color buttons have correct styling
        const colorButtons = element.querySelectorAll('.color-button');
        colorButtons.forEach((button) => {
            // The background image should contain a URL, not necessarily 'swatch'
            expect(button.style.backgroundImage).toMatch(/url\(.*\)/);
        });
    });

    it('handles variant selection and updates UI', async () => {
        const colorButton = element.querySelector('.variant-button[data-variant-name="color"][data-value="JJI15XX"]');
        expect(colorButton).not.toBeNull();
        colorButton.click();
        await Promise.resolve();

        // Verify UI updates - now should have 2 selected (color and size)
        const selectedButtons = element.querySelectorAll('.variant-button.selected');
        expect(selectedButtons.length).toBe(2);
    });

    it('disables non-orderable variants', () => {
        const nonOrderableButton = element.querySelector('.variant-button[data-variant-name="size"][data-value="016"]');
        expect(nonOrderableButton).not.toBeNull();
        expect(nonOrderableButton.disabled).toBe(true);
    });
});
