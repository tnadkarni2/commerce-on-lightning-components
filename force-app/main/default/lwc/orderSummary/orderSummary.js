/*
 * Copyright (c) 2025, salesforce.com, inc.
 * All rights reserved.
 * SPDX-License-Identifier: Apache-2.0
 * For full license text, see the LICENSE file in the repo
 * root or https://opensource.org/licenses/apache-2-0/
 */
import { LightningElement, api } from 'lwc';
import {
    confirmationTitle,
    orderNoLabel,
    totalItemsLabel,
    subtotalLabel,
    shippingLabel,
    taxesLabel,
    totalLabel,
    freeShippingLabel,
    defaultDeliveryMessage,
    cartSummaryPrefix,
    cartSummaryMiddle,
} from './labels';

export default class OrderSummary extends LightningElement {
    @api contentType;
    @api orderDetails;

    isExpanded = false;

    i18n = {
        confirmationTitle,
        orderNoLabel,
        totalItemsLabel,
        subtotalLabel,
        shippingLabel,
        taxesLabel,
        totalLabel,
        freeShippingLabel,
        defaultDeliveryMessage,
        cartSummaryPrefix,
        cartSummaryMiddle,
    };

    get formattedCurrency() {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: this.orderDetails?.currencyCode || 'USD',
        });
    }

    get items() {
        return (this.orderDetails?.items || []).map((item) => ({
            ...item,
            formattedPrice: this.formatPrice(item.itemSubtotal, this.orderDetails?.currencyCode),
        }));
    }

    formatPrice(amount, currencyCode = 'USD') {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: currencyCode,
        }).format(amount);
    }

    get subtotal() {
        return this.formatPrice(this.orderDetails?.orderSubtotal || 0, this.orderDetails?.currencyCode);
    }

    get shipping() {
        const shipping = this.orderDetails?.shippingCost || 0;
        return shipping === 0
            ? this.i18n.freeShippingLabel
            : this.formatPrice(shipping, this.orderDetails?.currencyCode);
    }

    get taxes() {
        return this.formatPrice(this.orderDetails?.taxes || 0, this.orderDetails?.currencyCode);
    }

    get total() {
        return this.formatPrice(this.orderDetails?.orderTotal || 0, this.orderDetails?.currencyCode);
    }

    get id() {
        return this.orderDetails?.id || '';
    }

    get totalItems() {
        return this.orderDetails?.items?.length || 0;
    }

    get summaryMessage() {
        return this.orderDetails?.summaryInfo || this.i18n.defaultDeliveryMessage;
    }

    get isCartSummary() {
        return this.contentType === 'cartSummary';
    }

    get cartSummaryParts() {
        if (this.isCartSummary) {
            return {
                prefix: this.i18n.cartSummaryPrefix,
                itemCount: this.totalItems,
                middle: this.i18n.cartSummaryMiddle,
                total: this.total,
            };
        }
        return null;
    }

    get confirmationTitle() {
        return this.isCartSummary ? this.orderDetails?.summaryInfo : this.i18n.confirmationTitle;
    }

    get caretIconName() {
        return this.isExpanded ? 'utility:chevronup' : 'utility:chevrondown';
    }

    get headerClasses() {
        return `confirmation-header slds-grid slds-grid_vertical-align-center${this.isExpanded ? ' expanded' : ''}`;
    }

    get confirmationTitleClasses() {
        return `confirmation-title${this.isCartSummary ? ' cart-summary-title' : ''}`;
    }

    handleToggleExpanded() {
        this.isExpanded = !this.isExpanded;
    }
}
