/*
 * Copyright (c) 2025, salesforce.com, inc.
 * All rights reserved.
 * SPDX-License-Identifier: Apache-2.0
 * For full license text, see the LICENSE file in the repo
 * root or https://opensource.org/licenses/apache-2-0/
 */
import { LightningElement, api } from 'lwc';
import { quantityLabel } from './labels';

export default class ProductSummaryComponent extends LightningElement {
    i18n = { quantityLabel };
    @api item;

    get imageUrl() {
        return this.item?.imageUrl;
    }

    get name() {
        return this.item?.name;
    }

    get facets() {
        return this.item?.facets || [];
    }

    get hasFacets() {
        return Array.isArray(this.item?.facets) && this.item.facets.length > 0;
    }

    get quantity() {
        return this.item?.quantity;
    }

    get formattedPrice() {
        return this.item?.formattedPrice;
    }

    get standardPrice() {
        return this.item?.standardPrice;
    }

    get hasStandardPrice() {
        return (
            this.standardPrice !== null &&
            this.standardPrice !== undefined &&
            this.standardPrice !== this.item?.itemSubtotal
        );
    }

    get formattedStandardPrice() {
        if (!this.hasStandardPrice) return null;

        const currencyCode = this.item?.currencyCode || 'USD';
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: currencyCode,
        }).format(this.standardPrice);
    }
}
