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
    promotionsLabel,
    shippingLabel,
    shippingDiscountLabel,
    taxesLabel,
    totalLabel,
    tbdLabel,
    freeShippingLabel,
    defaultDeliveryMessage,
    cartSummaryPrefix,
    cartSummaryMiddle,
    itemSingular,
    itemPlural,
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
        promotionsLabel,
        shippingLabel,
        shippingDiscountLabel,
        taxesLabel,
        totalLabel,
        tbdLabel,
        freeShippingLabel,
        defaultDeliveryMessage,
        cartSummaryPrefix,
        cartSummaryMiddle,
        itemSingular,
        itemPlural,
    };

    /**
     * Gets a formatted currency formatter instance based on the order's currency code
     * @returns {Intl.NumberFormat} Currency formatter instance
     */
    get formattedCurrency() {
        console.log('order details from order', this.orderDetails);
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
        return (this.orderDetails?.orderLineItems || this.orderDetails?.items || []).map((item) => ({
            ...item,
            name: item.name || item.productName,
            itemSubtotal: item.itemSubtotal || item.productSubtotal,
            formattedPrice: this.formatPrice(
                item.itemSubtotal || item.productSubtotal,
                this.orderDetails?.currencyCode
            ),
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
     * Gets the formatted promotions amount
     * @returns {string} Formatted currency string for promotions
     */
    get promotions() {
        const promotions = this.orderDetails?.promotionsAmount || 0;
        return promotions === 0
            ? this.formatPrice(0, this.orderDetails?.currencyCode)
            : `-${this.formatPrice(Math.abs(promotions), this.orderDetails?.currencyCode)}`;
    }

    /**
     * Gets the formatted shipping cost, TBD, or free shipping label
     * @returns {string} Formatted shipping cost, "TBD", or "Free Shipping" label
     */
    get shipping() {
        const shipping = this.orderDetails?.shippingTotal;
        if (shipping === null || shipping === undefined) {
            return this.i18n.tbdLabel;
        }
        return shipping === 0
            ? this.i18n.freeShippingLabel
            : this.formatPrice(shipping, this.orderDetails?.currencyCode);
    }

    /**
     * Gets the formatted shipping discount amount
     * @returns {string} Formatted currency string for shipping discount
     */
    get shippingDiscount() {
        const discount = this.orderDetails?.shippingDiscount || 0;
        return discount === 0
            ? this.formatPrice(0, this.orderDetails?.currencyCode)
            : `-${this.formatPrice(Math.abs(discount), this.orderDetails?.currencyCode)}`;
    }

    /**
     * Gets the formatted tax amount or TBD
     * @returns {string} Formatted currency string for taxes or "TBD"
     */
    get taxes() {
        const taxes = this.orderDetails?.taxTotal;
        if (taxes === null || taxes === undefined) {
            return this.i18n.tbdLabel;
        }
        return this.formatPrice(taxes, this.orderDetails?.currencyCode);
    }

    /**
     * Determines if promotions should be displayed
     * @returns {boolean} True if promotions amount is greater than 0
     */
    get hasPromotions() {
        const promotions = this.orderDetails?.promotionsAmount || 0;
        return promotions > 0;
    }

    /**
     * Determines if shipping discount should be displayed
     * @returns {boolean} True if shipping discount amount is greater than 0
     */
    get hasShippingDiscount() {
        const discount = this.orderDetails?.shippingDiscount || 0;
        return discount > 0;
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
        return this.orderDetails?.orderNumber || '';
    }

    /**
     * Gets the total number of items in the order
     * @returns {number} Total count of items
     */
    get totalItems() {
        return this.orderDetails?.orderLineItems?.length || this.orderDetails?.items?.length || 0;
    }

    /**
     * Gets the summary message for delivery or default message
     * @returns {string} Summary information or default delivery message
     */
    get summaryMessage() {
        return this.orderDetails?.deliveryInfo || this.i18n.defaultDeliveryMessage;
    }

    /**
     * Determines if this is a cart summary view
     * @returns {boolean} True if content type is 'cartSummary'
     */
    get isCartSummary() {
        return this.contentType === 'cartSummary';
    }

    /**
     * Determines if there is only one item in the cart
     * @returns {boolean} True if there is exactly one item
     */
    get isSingleItem() {
        return this.totalItems === 1;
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
        if (this.isCartSummary) {
            const summaryInfo = this.orderDetails?.summaryInfo;
            if (summaryInfo) {
                // Extract content up to the first <br> tag
                const brIndex = summaryInfo.indexOf('<br');
                return brIndex !== -1 ? summaryInfo.substring(0, brIndex) : summaryInfo;
            }
            return '';
        }
        return this.i18n.confirmationTitle;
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
