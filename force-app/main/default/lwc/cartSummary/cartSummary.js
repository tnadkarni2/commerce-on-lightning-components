/*
 * Copyright (c) 2025, salesforce.com, inc.
 * All rights reserved.
 * SPDX-License-Identifier: Apache-2.0
 * For full license text, see the LICENSE file in the repo
 * root or https://opensource.org/licenses/apache-2-0/
 */
import { api, LightningElement, track } from 'lwc';
import CHECKOUT_BUTTON_LABEL from '@salesforce/label/c.Cart_checkoutButtonLabel';

/**
 * @typedef {object} CartButton
 * @property {string} buttonLabel - The label of the button
 * @property {string} buttonLink - The URL the button links to
 * @property {string} class - The CSS class of the button
 * @property {string} variant - The variant of the button (primary/secondary)
 */

/**
 * @typedef {object} CartSummaryData
 * @property {string} headerMessage - Rich text content for the header
 * @property {string} footerMessage - Rich text content for the footer
 * @property {string} checkoutButtonUrl - URL for the checkout button
 * @property {string} expressPaymentUrl - URL for the express payment domain
 */

/**
 * @description CartSummary component displays cart summary information with checkout button
 * @example
 * <c-cart-summary cart-summary={cartSummaryData}></c-cart-summary>
 */
export default class CartSummary extends LightningElement {
    static renderMode = 'light';

    // Button class constant
    static BUTTON_CLASS = 'button-checkout';

    /**
     * @description Cart summary data containing button information
     * @type {CartSummaryData}
     */
    @api cartSummary = {};

    /**
     * @description Conversation entry ID needed for express button generation
     * @type {string} Entry ID
     */
    @api entryId = '';

    /**
     * @description Tracks whether the express payment component has finished loading
     * @type {boolean}
     */
    @track isExpressLoaded = false;

    /**
     * @description Tracks whether the express payment is available
     * @type {boolean}
     */
    @track isExpressAvailable = false;

    /**
     * @description Gets the express payment URL safely handling null cartSummary
     * @returns {string} Express payment URL or empty string
     */
    get expressPaymentUrl() {
        return this.cartSummary?.expressPaymentUrl || '';
    }

    /**
     * @description Gets the footer message safely handling null cartSummary
     * @returns {string} Footer message or empty string
     */
    get footerMessage() {
        return this.cartSummary?.footerMessage || '';
    }

    /**
     * @description Handles the expressLoaded event from c-express-payment component
     * @param {CustomEvent} event - The expressloaded event containing availability detail
     */
    handleExpressLoaded(event) {
        this.isExpressLoaded = true;
        this.isExpressAvailable = event.detail?.available || false;
    }

    /**
     * @description Gets the CSS classes for the loading container
     * @returns {string} CSS classes based on loading state
     */
    get loadingContainerClass() {
        return `loading-container slds-is-relative${this.isExpressLoaded ? ' loaded' : ''}`;
    }

    /**
     * @description Gets the CSS classes for the express container
     * @returns {string} CSS classes based on loading state
     */
    get expressContainerClass() {
        const baseClasses = 'express-container slds-col slds-p-left_medium slds-p-right_medium';
        return this.isExpressLoaded ? `${baseClasses} slds-p-bottom_x-small` : baseClasses;
    }

    /**
     * @description Gets the inline styles for the express container
     * @returns {string} CSS styles to hide/show the express container
     */
    get expressContainerStyle() {
        // Hide the express container if it's loaded but not available
        return this.isExpressLoaded && !this.isExpressAvailable ? 'display: none;' : '';
    }

    /**
     * @description Handles checkout button click events
     * @param {Event} event - The click event
     */
    handleButtonClick(event) {
        const buttonElement = event.currentTarget;
        const buttonClass = buttonElement.dataset.buttonClass;

        // Verify this is the checkout button
        if (buttonClass !== CartSummary.BUTTON_CLASS) {
            return;
        }

        const checkoutUrl = this.cartSummary?.checkoutButtonUrl;

        if (!checkoutUrl) {
            return;
        }

        try {
            window.open(checkoutUrl, '_blank');
        } catch (error) {
            console.error('Failed to open checkout URL:', error);
        }
    }

    /**
     * @description Determines if the checkout button should be displayed
     * @returns {boolean} True if button should be shown
     */
    get shouldShowButton() {
        return this.isExpressLoaded;
    }

    /**
     * @description Computed property that returns the checkout button configuration
     * @returns {object} Button object with class and variant properties
     */
    get button() {
        const hasCheckoutUrl = !!this.cartSummary?.checkoutButtonUrl;

        return {
            buttonLabel: CHECKOUT_BUTTON_LABEL,
            buttonLink: this.cartSummary?.checkoutButtonUrl,
            class: CartSummary.BUTTON_CLASS,
            variant: this.isExpressAvailable ? 'secondary' : 'primary',
            disabled: !hasCheckoutUrl,
            assistiveText: hasCheckoutUrl ? 'Proceed to checkout' : 'Checkout not available',
        };
    }
}
