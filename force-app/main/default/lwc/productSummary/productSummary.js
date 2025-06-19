/*
 * Copyright (c) 2025, salesforce.com, inc.
 * All rights reserved.
 * SPDX-License-Identifier: Apache-2.0
 * For full license text, see the LICENSE file in the repo
 * root or https://opensource.org/licenses/apache-2-0/
 */
import { LightningElement, api } from 'lwc';
import { quantityLabelAssistiveText } from './labels';

export default class ProductSummaryComponent extends LightningElement {
    i18n = { quantityLabelAssistiveText };
    @api item;

    /**
     * Gets the product image URL
     * @returns {string} URL of the product image
     */
    get imageUrl() {
        return this.item?.imageUrl;
    }

    /**
     * Gets the product name
     * @returns {string} Name of the product
     */
    get name() {
        return this.item?.name;
    }

    /**
     * Gets the product variants (attributes/characteristics) with their labels
     * @returns {Array} Array of product variants with labels or empty array
     */
    get facets() {
        // Return an empty array immediately if item or item.variants is not a valid array.
        // This handles undefined, null, and non-array types for item.variants.
        if (!Array.isArray(this.item?.variants)) {
            return [];
        }

        // Create a Map for lookup of variationAttributes by their ID.
        const variationAttributesMap = new Map();
        if (Array.isArray(this.item.variationAttributes)) {
            this.item.variationAttributes.forEach((attr) => {
                variationAttributesMap.set(attr.id, attr.label);
            });
        }

        return this.item.variants.map((variant) => {
            // Attempt to get the label from the pre-built map.
            // Fallback to variant.type if no matching attribute label is found.
            const label = variationAttributesMap.get(variant.type) || variant.type;

            return {
                ...variant,
                label: label,
            };
        });
    }

    /**
     * Determines if the product has variants
     * @returns {boolean} True if product has variants array with items
     */
    get hasFacets() {
        return Array.isArray(this.item?.variants) && this.item.variants.length > 0;
    }

    /**
     * Gets the product quantity
     * @returns {number} Quantity of the product
     */
    get quantity() {
        return this.item?.quantity;
    }

    /**
     * Gets the formatted price of the product
     * @returns {string} Pre-formatted price string
     */
    get formattedPrice() {
        return this.item?.formattedPrice;
    }

    /**
     * Gets the standard price of the product
     * @returns {number} Standard price amount
     */
    get standardPrice() {
        return this.item?.originalSubtotal;
    }

    /**
     * Determines if the product has a valid standard price different from current price
     * @returns {boolean} True if standard price exists and differs from item subtotal
     */
    get hasStandardPrice() {
        return (
            this.standardPrice !== null &&
            this.standardPrice !== undefined &&
            this.standardPrice !== this.item?.itemSubtotal
        );
    }

    /**
     * Gets the formatted standard price for display
     * @returns {string | null} Formatted standard price string or null if not applicable
     */
    get formattedStandardPrice() {
        if (!this.hasStandardPrice) return null;

        const currencyCode = this.item?.currencyCode || 'USD';
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: currencyCode,
        }).format(this.standardPrice);
    }
}
