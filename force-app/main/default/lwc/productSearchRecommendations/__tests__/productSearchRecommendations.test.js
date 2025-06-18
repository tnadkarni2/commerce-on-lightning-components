/*
 * Copyright (c) 2025, salesforce.com, inc.
 * All rights reserved.
 * SPDX-License-Identifier: Apache-2.0
 * For full license text, see the LICENSE file in the repo
 * root or https://opensource.org/licenses/apache-2-0/
 */
import { createElement } from 'lwc';
import ProductSearchRecommendations from 'c/productSearchRecommendations';

describe('c-product-search-recommendations', () => {
    let element;

    beforeEach(() => {
        element = createElement('c-product-search-recommendations', {
            is: ProductSearchRecommendations,
        });
        document.body.appendChild(element);
    });

    afterEach(() => {
        while (document.body.firstChild) {
            document.body.removeChild(document.body.firstChild);
        }
    });

    it('displays products description', async () => {
        const productsDescription = 'Recommended Products';
        element.productsDescription = productsDescription;

        await Promise.resolve();

        const descriptionElement = element.querySelector('.products-description');
        expect(descriptionElement.textContent).toBe(productsDescription);
    });

    it('displays product cards correctly', async () => {
        const productData = [
            { name: 'Product 1', imageUrl: 'image1.jpg', description: 'Description 1', price: 19.99 },
            { name: 'Product 2', imageUrl: 'image2.jpg', description: 'Description 2', price: 29.99 },
        ];
        element.productData = productData;

        await Promise.resolve();

        const productCards = element.querySelectorAll('.product-card');
        expect(productCards.length).toBe(2);

        productCards.forEach((card, index) => {
            const product = productData[index];
            expect(card.querySelector('.product-name').textContent).toBe(product.name);
            expect(card.querySelector('.product-description').textContent).toBe(product.description);
            expect(card.querySelector('.product-image').src).toContain(product.imageUrl);
            expect(card.querySelector('.product-price').value).toBe(product.price);
        });
    });

    it('handles "Add to Cart" button click', async () => {
        const productData = [{ name: 'Test Product', price: 9.99 }];
        element.productData = productData;
        const handleAddToCart = jest.fn();
        element.addEventListener('addtocart', handleAddToCart);

        await Promise.resolve();

        const addToCartButton = element.querySelector('.add-to-cart');
        addToCartButton.click();
        expect(handleAddToCart).toHaveBeenCalled();
    });

    it('displays categories description', async () => {
        const categoriesDescription = 'Product Categories';
        element.categoriesDescription = categoriesDescription;

        await Promise.resolve();

        const descriptionElement = element.querySelector('.categories-description');
        expect(descriptionElement.textContent).toBe(categoriesDescription);
    });

    it('displays category buttons correctly', async () => {
        const categoryData = [
            { id: '1', name: 'Category 1', type: 'Type 1' },
            { id: '2', name: 'Category 2', type: 'Type 2' },
        ];
        element.categoryData = categoryData;

        await Promise.resolve();

        const categoryButtons = element.querySelectorAll('.category-button');
        expect(categoryButtons.length).toBe(2);

        categoryButtons.forEach((button, index) => {
            expect(button.textContent).toBe(categoryData[index].name);
        });
    });

    it('handles category selection', async () => {
        const categoryData = [{ id: '1', name: 'Test Category', type: 'Type 1' }];
        element.categoryData = categoryData;
        const handleSelectCategory = jest.fn();
        element.addEventListener('selectcategory', handleSelectCategory);

        await Promise.resolve();

        const categoryButton = element.querySelector('.category-button');
        categoryButton.click();
        expect(handleSelectCategory).toHaveBeenCalled();
    });

    it('handles "Show Product" button click', async () => {
        const productData = [
            {
                name: 'Test Product',
                id: 'TEST-123',
                url: 'https://test.com/product',
                price: 9.99,
            },
        ];
        element.productData = productData;
        const handleShowProduct = jest.fn();
        element.addEventListener('showproduct', handleShowProduct);

        await Promise.resolve();

        const productName = element.querySelector('.product-name');
        expect(productName.dataset.id).toBe('TEST-123');
        expect(productName.dataset.url).toBe('https://test.com/product');

        productName.click();
        expect(handleShowProduct).toHaveBeenCalledWith(
            expect.objectContaining({
                detail: {
                    name: 'Test Product',
                    id: 'TEST-123',
                },
            })
        );
    });
});
