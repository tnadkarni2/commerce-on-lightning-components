/*
 * Copyright (c) 2025, salesforce.com, inc.
 * All rights reserved.
 * SPDX-License-Identifier: Apache-2.0
 * For full license text, see the LICENSE file in the repo
 * root or https://opensource.org/licenses/apache-2-0/
 */
import { api, LightningElement } from 'lwc';
import { addToCartAssistiveText } from './labels';

export default class ProductDetails extends LightningElement {
    static renderMode = 'light';

    @api product;

    quantity = 1;

    i18n = { addToCartAssistiveText };

    get productImageLinks() {
        if (!this.product?.images) {
            return [];
        }

        return Object.values(this.product.images).flat();
    }

    renderedCallback() {
        let style = document.createElement('style');
        style.innerText = `.slds-carousel__content {
            display: none;
        }
        .slds-carousel__indicator-action {
            width: 0.5rem;
            height: 0.5rem;
            background: var(--dxp-g-neutral-1, #d9d7d5);
            border: none;
            border-radius: 50%;
        }
        .slds-carousel__indicator-action:focus {
            box-shadow: var(--dxp-g-success-contrast, #000000);
        }
        .slds-carousel__indicator-action:hover {
            background-color: var(--dxp-g-neutral-2, #b2aeaa);
        }
        .slds-carousel__indicator-action.slds-is-active, .slds-carousel__indicator-action.slds-is-active:hover {
            background: var(--dxp-g-success-contrast, #000000);
            border-color: var(--dxp-g-success-contrast, #000000);
        }
        .slds-carousel__image {
            outline-color: var(--dxp-g-success-contrast, #000000);
        }
        .slds-carousel__panel-action:focus {
            box-shadow: var(--dxp-g-success-contrast, #000000);
        }`;
        this.querySelector('lightning-carousel').appendChild(style);
    }

    handleAddToCart() {
        this.dispatchEvent(
            new CustomEvent('addtocart', {
                detail: this.product.title,
            })
        );
    }

    get quantityAssistiveText() {
        return 'Quantity';
    }

    increment() {
        this.quantity++;
    }

    decrement() {
        if (this.quantity > 1) {
            this.quantity--;
        }
    }

    get isDecrementDisabled() {
        return this.quantity <= 1;
    }
}
