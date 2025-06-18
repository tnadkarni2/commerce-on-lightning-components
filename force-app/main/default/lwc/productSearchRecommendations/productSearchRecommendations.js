/*
 * Copyright (c) 2025, salesforce.com, inc.
 * All rights reserved.
 * SPDX-License-Identifier: Apache-2.0
 * For full license text, see the LICENSE file in the repo
 * root or https://opensource.org/licenses/apache-2-0/
 */
import { LightningElement, api } from 'lwc';
import { addToCartAssistiveText } from './labels';

export default class productSearchRecommendations extends LightningElement {
    static renderMode = 'light';

    i18n = { addToCartAssistiveText };

    @api productData = [];
    @api productsDescription = '';
    @api categoryData = [];
    @api categoriesDescription = '';

    handleAddToCart(event) {
        const productName = event.target.name;

        if (productName) {
            this.dispatchEvent(
                new CustomEvent('addtocart', {
                    detail: productName,
                })
            );
        }
    }

    handleSelectCategory(event) {
        const categoryName = event.target.name;
        const categoryId = event.target.dataset.id;

        if (categoryName && categoryId) {
            this.dispatchEvent(
                new CustomEvent('selectcategory', {
                    detail: {
                        name: categoryName,
                        id: categoryId,
                    },
                })
            );
        }
    }

    handleShowProduct(event) {
        const productName = event.target.name;
        const productId = event.target.dataset.id;

        if (productName && productId) {
            this.dispatchEvent(
                new CustomEvent('showproduct', {
                    detail: {
                        name: productName,
                        id: productId,
                    },
                })
            );
        }
    }
}
