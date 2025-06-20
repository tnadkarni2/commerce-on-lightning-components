/*
 * Copyright (c) 2025, salesforce.com, inc.
 * All rights reserved.
 * SPDX-License-Identifier: Apache-2.0
 * For full license text, see the LICENSE file in the repo
 * root or https://opensource.org/licenses/apache-2.0/
 */
import { createElement } from 'lwc';
import ProductSearchRecommendations from 'c/productSearchRecommendations';

const mockProducts = [
    {
        id: '1',
        name: 'Test Product 1',
        imageUrl: 'https://example.com/image1.jpg',
        price: 29.99,
        currencyCode: 'USD',
    },
    {
        id: '2',
        name: 'Test Product 2',
        imageUrl: 'https://example.com/image2.jpg',
        price: 39.99,
        currencyCode: 'USD',
    },
];

const mockCategories = [
    { id: '1', name: 'Category 1' },
    { id: '2', name: 'Category 2' },
];

describe('c-product-search-recommendations', () => {
    afterEach(() => {
        // The jsdom instance is shared across test cases in a single file so reset the DOM
        while (document.body.firstChild) {
            document.body.removeChild(document.body.firstChild);
        }
    });

    it('displays product cards correctly', async () => {
        const element = createElement('c-product-search-recommendations', {
            is: ProductSearchRecommendations,
        });
        element.productData = mockProducts;
        document.body.appendChild(element);

        await Promise.resolve();

        // Product cards are now rendered inside the commonCarousel component
        const carousel = element.querySelector('c-common-carousel');
        expect(carousel).not.toBeNull();
        expect(carousel.productData).toEqual(mockProducts);
    });

    it('renders carousel component with correct properties', async () => {
        const element = createElement('c-product-search-recommendations', {
            is: ProductSearchRecommendations,
        });
        element.productData = mockProducts;
        document.body.appendChild(element);

        await Promise.resolve();

        const carousel = element.querySelector('c-common-carousel');
        expect(carousel).not.toBeNull();
        expect(carousel.displayMode).toBe('productSearchRecommendations');
        expect(carousel.itemsPerSlide).toBe('3'); // Comes from template as string
    });

    it('displays categories description', async () => {
        const element = createElement('c-product-search-recommendations', {
            is: ProductSearchRecommendations,
        });
        element.categoriesDescription = 'Test categories description';
        element.categoryData = mockCategories;
        document.body.appendChild(element);

        await Promise.resolve();

        const description = element.querySelector('.categories-description');
        expect(description).not.toBeNull();
        expect(description.textContent).toBe('Test categories description');
    });

    it('displays categories correctly', async () => {
        const element = createElement('c-product-search-recommendations', {
            is: ProductSearchRecommendations,
        });
        element.categoryData = mockCategories;
        document.body.appendChild(element);

        await Promise.resolve();

        const categoryButtons = element.querySelectorAll('.category-button');
        expect(categoryButtons.length).toBe(mockCategories.length);

        categoryButtons.forEach((button, index) => {
            expect(button.textContent).toBe(mockCategories[index].name);
        });
    });

    it('handles product clicks correctly through carousel', async () => {
        const element = createElement('c-product-search-recommendations', {
            is: ProductSearchRecommendations,
        });
        element.productData = mockProducts;

        const showProductHandler = jest.fn();
        element.addEventListener('showproduct', showProductHandler);

        document.body.appendChild(element);

        await Promise.resolve();

        // Simulate the carousel firing the productselected event
        const carousel = element.querySelector('c-common-carousel');
        expect(carousel).not.toBeNull();

        // Simulate carousel event
        carousel.dispatchEvent(
            new CustomEvent('productselected', {
                detail: {
                    productName: mockProducts[0].name,
                    productId: mockProducts[0].id,
                    productUrl: mockProducts[0].url,
                },
                bubbles: true,
            })
        );

        expect(showProductHandler).toHaveBeenCalledWith(
            expect.objectContaining({
                detail: {
                    name: mockProducts[0].name,
                    id: mockProducts[0].id,
                    url: mockProducts[0].url,
                },
            })
        );
    });

    it('handles category selection correctly', async () => {
        const element = createElement('c-product-search-recommendations', {
            is: ProductSearchRecommendations,
        });
        element.categoryData = mockCategories;

        const selectCategoryHandler = jest.fn();
        element.addEventListener('selectcategory', selectCategoryHandler);

        document.body.appendChild(element);

        await Promise.resolve();

        const firstCategoryButton = element.querySelector('.category-button');
        expect(firstCategoryButton).not.toBeNull();

        firstCategoryButton.click();

        expect(selectCategoryHandler).toHaveBeenCalledWith(
            expect.objectContaining({
                detail: {
                    name: mockCategories[0].name,
                    id: mockCategories[0].id,
                },
            })
        );
    });
});
