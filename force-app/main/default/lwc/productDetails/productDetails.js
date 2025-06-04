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

    @api maxQuantity = 100000;

    i18n = { addToCartAssistiveText };

    selectedVariants = {};

    /**
     * Initializes the selected variants object with default values from variationAttributes.
     * If a variant has a 'selected' property, it will be used as the default value.
     * @returns {object} Object containing the initial selected variants
     */
    get initialSelectedVariants() {
        if (!this.product?.variationAttributes?.length) {
            return {};
        }

        return this.product.variationAttributes.reduce((accSelectedVariants, variant) => {
            if (variant?.selected) {
                accSelectedVariants[variant.id] = variant.selected;
            }
            return accSelectedVariants;
        }, {});
    }

    get productImageLinks() {
        return Array.isArray(this.product?.productImageGroups) && this.product?.productImageGroups.length > 0
            ? this.product.productImageGroups[0].images
            : [];
    }

    get productVariants() {
        return this.product?.variationAttributes || [];
    }

    connectedCallback() {
        this.selectedVariants = this.initialSelectedVariants;
    }

    /**
     * Generates the CSS class string for variant buttons based on their state.
     * Includes classes for color variants, selected state, and disabled state.
     * @param {object} variant - The variant object containing id and other properties
     * @param {object} option - The option object containing value and isOrderable status
     * @returns {string} CSS class string for the variant button
     */
    getVariantClass(variant, option) {
        return `variant-button ${this.selectedVariants[variant.id] === option.value ? 'selected' : ''}`;
    }

    /**
     * Checks if a specific variant option is available for ordering.
     * Verifies if the variant exists in the matrix and is marked as orderable.
     * @param {string} variantId - The ID of the variant type (e.g., 'color', 'size')
     * @param {string} optionValue - The value of the specific option to check
     * @returns {boolean} True if the variant option is orderable, false otherwise
     */
    isVariantOrderable(variantId, optionValue) {
        if (!this.product?.variantMatrix?.length || !variantId || !optionValue) {
            return false;
        }
        return this.product.variantMatrix.some((matrixVariant) => {
            if (matrixVariant?.[variantId] === optionValue && matrixVariant?.orderable) {
                return true;
            }
            return false;
        });
    }

    /**
     * Generates the variant options for the product.
     * @returns {Array} Array of variant options
     */
    get variantOptions() {
        if (!this.productVariants?.length) {
            return [];
        }
        return this.productVariants.map((variant) => ({
            ...variant,
            options: Array.isArray(variant?.options)
                ? variant.options.reduce((acc, option) => {
                      if (!option?.value) {
                          return acc;
                      }
                      const isOrderable = this.isVariantOrderable(variant.id, option.value);
                      return [
                          ...acc,
                          {
                              ...option,
                              disabled: !isOrderable,
                              ariaPressed: this.selectedVariants[variant.id] === option.value,
                              ariaLabel: `Select ${option.label} for ${variant.name}`,
                              class: this.getVariantClass(variant, { ...option }),
                          },
                      ];
                  }, [])
                : [],
        }));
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
                detail: this.product.name,
            })
        );
    }

    get quantityAssistiveText() {
        return 'Quantity';
    }

    _quantity = 1;

    @api
    get quantity() {
        return this._quantity;
    }
    set quantity(value) {
        this._quantity = Number(value) || 1;
    }

    increment() {
        if (this._quantity < this.maxQuantity) {
            this._quantity++;
        }
    }

    decrement() {
        if (this._quantity > 1) {
            this._quantity--;
        }
    }

    get isIncrementDisabled() {
        return this._quantity >= this.maxQuantity;
    }

    get isDecrementDisabled() {
        return this._quantity <= 1;
    }
}
