/*
 * Copyright (c) 2025, salesforce.com, inc.
 * All rights reserved.
 * SPDX-License-Identifier: Apache-2.0
 * For full license text, see the LICENSE file in the repo
 * root or https://opensource.org/licenses/apache-2-0/
 */
import { api, LightningElement } from 'lwc';
import { addToCartAssistiveText, quantityLabelAssistiveText } from './labels';

// Constants
const SWATCH_IMAGE_URL_PATTERN =
    'https://edge.disstg.commercecloud.salesforce.com/dw/image/v2/ZZEU_052/on/demandware.static/-/Sites-apparel-m-catalog/default/dwd0f65a3e/images/swatch/PG.10217073.{value}.CP.jpg';
export default class ProductDetails extends LightningElement {
    static renderMode = 'light';

    _productData;
    @api
    get product() {
        return this._productData;
    }

    set product(value) {
        this._productData = value;
    }

    i18n = { addToCartAssistiveText, quantityLabelAssistiveText };

    selectedVariants = {};

    get productImageLinks() {
        return this.getFilteredImages();
    }

    get productVariants() {
        return this._productData?.variationAttributes || [];
    }

    /**
     * Initializes the selected variants object with default values from variationAttributes.
     * If a variant has a 'selected' property, it will be used as the default value.
     * @returns {object} Object containing the initial selected variants
     */
    get initialSelectedVariants() {
        if (!this.productVariants?.length) {
            return {};
        }

        return this.productVariants.reduce((accSelectedVariants, variant) => {
            if (variant?.selected) {
                accSelectedVariants[variant.id] = variant.selected;
            }
            return accSelectedVariants;
        }, {});
    }

    /**
     * Filters the variant matrix to find variants that match all currently selected variant values.
     * Used to determine available combinations and their prices.
     * @returns {Array} Array of matching variants from the variant matrix
     */
    getFilteredVariants() {
        if (!this._productData?.variationMatrix?.length || !Object.keys(this.selectedVariants).length) {
            return [];
        }

        return this._productData.variationMatrix.filter((variant) => {
            return Object.entries(this.selectedVariants).every(([key, value]) => {
                return variant?.variationAttributeValues?.[key] === value;
            });
        });
    }

    /**
     * Filters product images based on the selected color variant.
     * If a color is selected, returns images for that color variant.
     * If no color is selected or no matching images found, returns default images.
     * @returns {Array} Array of image objects for the selected color variant
     */
    getFilteredImages() {
        if (!this._productData?.productImageGroups?.length) {
            return [];
        }

        if (this.selectedVariants?.color) {
            const filteredGroups = this._productData.productImageGroups.filter((imageGroup) => {
                return imageGroup?.variationAttributes?.some(
                    (attr) =>
                        attr?.id === 'color' && attr?.values?.some((val) => val?.value === this.selectedVariants.color)
                );
            });
            return filteredGroups?.[0]?.images || this._productData.productImageGroups[0]?.images || [];
        }
        return this._productData.productImageGroups[0]?.images || [];
    }

    connectedCallback() {
        this.selectedVariants = this.initialSelectedVariants;
        this.ensureOrderableSelection();
    }

    /**
     * Ensures that selected variants represent an orderable combination.
     * If a variant has no selection, picks the first orderable option.
     */
    ensureOrderableSelection() {
        this.productVariants.forEach((variant) => {
            if (!this.selectedVariants[variant.id] && variant?.options?.length) {
                for (const option of variant.options) {
                    const isOrderable = this.isVariantOrderable(variant.id, option.value);
                    if (isOrderable && !this.selectedVariants[variant.id]) {
                        this.selectedVariants[variant.id] = option.value;
                        break;
                    }
                }
            }
        });
    }

    /**
     * Generates the CSS class string for variant buttons based on their state.
     * Includes classes for color variants, selected state, and disabled state.
     * @param {object} variant - The variant object containing id and other properties
     * @param {object} option - The option object containing value and isOrderable status
     * @returns {string} CSS class string for the variant button
     */
    getVariantClass(variant, option) {
        return `variant-button ${variant.id === 'color' ? 'color-button' : ''} ${
            this.selectedVariants[variant.id] === option.value ? 'selected' : ''
        }`;
    }

    /**
     * Checks if a specific variant option is available for ordering.
     * Verifies if the variant exists in the matrix and is marked as orderable.
     * @param {string} variantId - The ID of the variant type (e.g., 'color', 'size')
     * @param {string} optionValue - The value of the specific option to check
     * @returns {boolean} True if the variant option is orderable, false otherwise
     */
    isVariantOrderable(variantId, optionValue) {
        if (!this._productData?.variationMatrix?.length || !variantId || !optionValue) {
            return false;
        }
        return this._productData.variationMatrix.some((matrixVariant) => {
            return (
                matrixVariant?.variationAttributeValues?.[variantId] === optionValue &&
                matrixVariant?.orderable === true
            );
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
        return this.productVariants.map((variant) => {
            return {
                ...variant,
                selectedValue: this.selectedVariants[variant.id] || '',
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
                                  isColor: variant.id === 'color',
                                  ariaPressed: this.selectedVariants[variant.id] === option.value,
                                  ariaLabel: `Select ${option.label} for ${variant.name}`,
                                  class: this.getVariantClass(variant, { ...option }),
                                  style: `background-image: url(${SWATCH_IMAGE_URL_PATTERN.replace(
                                      '{value}',
                                      option.value
                                  )})`,
                              },
                          ];
                      }, [])
                    : [],
            };
        });
    }

    handleVariantClick(event) {
        const variantName = event.currentTarget.dataset.variantName;
        const variantValue = event.currentTarget.dataset.value;
        this.selectedVariants[variantName] = variantValue;
        const filteredVariants = this.getFilteredVariants();
        this._productData = {
            ...this._productData,
            price: filteredVariants[0].price,
        };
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
                detail: this._productData.name,
            })
        );
    }

    get quantityConfig() {
        return {
            minQuantity: Number(this.product?.quantity?.minQuantity) || 1,
            increment: Number(this.product?.quantity?.increment) || 1,
            maxQuantity: Number(this.product?.quantity?.maxQuantity) || 100000,
        };
    }

    _quantity;
    @api
    get quantity() {
        if (!this._quantity) {
            this._quantity = this.quantityConfig.minQuantity;
        }
        return this._quantity;
    }
    set quantity(value) {
        this._quantity = Number(value) || this.quantityConfig.minQuantity;
    }

    increment() {
        if (this._quantity < this.quantityConfig.maxQuantity) {
            this._quantity = Number(this._quantity) + this.quantityConfig.increment;
        }
    }

    decrement() {
        if (this._quantity > this.quantityConfig.minQuantity) {
            this._quantity = Number(this._quantity) - this.quantityConfig.increment;
        }
    }

    get isIncrementDisabled() {
        return this._quantity >= this.quantityConfig.maxQuantity;
    }

    get isDecrementDisabled() {
        return this._quantity <= this.quantityConfig.minQuantity;
    }
}
