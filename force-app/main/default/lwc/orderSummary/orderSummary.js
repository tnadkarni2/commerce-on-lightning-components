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

    /**
     * Gets a formatted currency formatter instance based on the order's currency code
     * @returns {Intl.NumberFormat} Currency formatter instance
     */
    get formattedCurrency() {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: this.orderDetails?.currencyCode || 'USD',
        });
    }

    /**
     * Gets the order items with formatted prices
     * @returns {Array} Array of items with added formattedPrice property
     */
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

    /**
     * Gets the formatted subtotal amount
     * @returns {string} Formatted currency string for the order subtotal
     */
    get subtotal() {
        return this.formatPrice(this.orderDetails?.orderSubtotal || 0, this.orderDetails?.currencyCode);
    }

    /**
     * Gets the formatted shipping cost or free shipping label
     * @returns {string} Formatted shipping cost or "Free Shipping" label
     */
    get shipping() {
        const shipping = this.orderDetails?.shippingCost || 0;
        return shipping === 0
            ? this.i18n.freeShippingLabel
            : this.formatPrice(shipping, this.orderDetails?.currencyCode);
    }

    /**
     * Gets the formatted tax amount
     * @returns {string} Formatted currency string for taxes
     */
    get taxes() {
        return this.formatPrice(this.orderDetails?.taxes || 0, this.orderDetails?.currencyCode);
    }

    /**
     * Gets the formatted total amount
     * @returns {string} Formatted currency string for the order total
     */
    get total() {
        return this.formatPrice(this.orderDetails?.orderTotal || 0, this.orderDetails?.currencyCode);
    }

    /**
     * Gets the order ID
     * @returns {string} Order identifier
     */
    get id() {
        return this.orderDetails?.id || '';
    }

    /**
     * Gets the total number of items in the order
     * @returns {number} Total count of items
     */
    get totalItems() {
        return this.orderDetails?.items?.length || 0;
    }

    /**
     * Gets the summary message for delivery or default message
     * @returns {string} Summary information or default delivery message
     */
    get summaryMessage() {
        return this.orderDetails?.summaryInfo || this.i18n.defaultDeliveryMessage;
    }

    /**
     * Determines if this is a cart summary view
     * @returns {boolean} True if content type is 'cartSummary'
     */
    get isCartSummary() {
        return this.contentType === 'cartSummary';
    }

    /**
     * Gets the cart summary display parts when in cart summary mode
     * @returns {object | null} Summary of cart sections
     */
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

    /**
     * Gets the appropriate confirmation title based on content type
     * @returns {string} Cart summary info or default confirmation title
     */
    get confirmationTitle() {
        return this.isCartSummary ? this.orderDetails?.summaryInfo : this.i18n.confirmationTitle;
    }

    /**
     * Gets the appropriate caret icon name based on expanded state
     * @returns {string} Icon name for chevron up or down
     */
    get caretIconName() {
        return this.isExpanded ? 'utility:chevronup' : 'utility:chevrondown';
    }

    /**
     * Gets the CSS classes for the header element
     * @returns {string} Combined CSS classes for header styling
     */
    get headerClasses() {
        return `confirmation-header slds-grid slds-grid_vertical-align-center${this.isExpanded ? ' expanded' : ''}`;
    }

    /**
     * Gets the CSS classes for the confirmation title element
     * @returns {string} CSS classes for title styling based on content type
     */
    get confirmationTitleClasses() {
        return `confirmation-title${this.isCartSummary ? ' cart-summary-title' : ''}`;
    }

    handleToggleExpanded() {
        this.isExpanded = !this.isExpanded;
    }
}
