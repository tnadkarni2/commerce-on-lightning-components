/*
 * Copyright (c) 2025, salesforce.com, inc.
 * All rights reserved.
 * SPDX-License-Identifier: Apache-2.0
 * For full license text, see the LICENSE file in the repo
 * root or https://opensource.org/licenses/apache-2-0/
 */
import { api, LightningElement, track } from 'lwc';

// Global button type configuration - set to 'checkout' or 'cart'
const BUTTON_TYPE = 'checkout';

// Button class constants
const BUTTON_CLASSES = {
    VIEW_CART: 'button-view-cart',
    CHECKOUT: 'button-checkout',
};

// Button label constants
const BUTTON_LABELS = {
    CHECKOUT: 'Checkout',
    VIEW_CART: 'View Cart',
};

/**
 * @typedef {object} CartButton
 * @property {string} buttonLabel - The label of the button
 * @property {string} buttonLink - The URL the button links to
 * @property {string} class - The CSS class of the button
 * @property {string} variant - The variant of the button (primary/secondary)
 */

/**
 * @typedef {object} CartSummaryData
 * @property {string} header - Rich text content for the header
 * @property {string} footer - Rich text content for the footer
 */

/**
 * @description CartSummary component displays cart summary information with action buttons
 * @example
 * <c-cart-summary cart-summary={cartSummaryData}></c-cart-summary>
 */
export default class CartSummary extends LightningElement {
    static renderMode = 'light';

    /**
     * @description Content type from the agent response
     * @type {string}
     */

    @api contentType = 'cartSummary';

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
        console.log('isExpressLoaded', this.cartSummary);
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
     * @description Handles button click events
     * @param {Event} event - The click event
     */
    handleButtonClick(event) {
        const buttonClass = event.currentTarget.dataset.buttonClass;

        if (!buttonClass || (buttonClass !== BUTTON_CLASSES.CHECKOUT && buttonClass !== BUTTON_CLASSES.VIEW_CART)) {
            return;
        }

        const button = this.button;
        if (button?.buttonLink) {
            window.open(button.buttonLink, '_blank');
        }
    }

    /**
     * @description Computed property that returns the single button configuration
     * @returns {object} Button object with class and variant properties
     */
    get button() {
        const isCheckout = BUTTON_TYPE === 'checkout';

        return {
            buttonLabel: isCheckout ? BUTTON_LABELS.CHECKOUT : BUTTON_LABELS.VIEW_CART,
            buttonLink: isCheckout ? '/checkout' : '/cart',
            class: isCheckout ? BUTTON_CLASSES.CHECKOUT : BUTTON_CLASSES.VIEW_CART,
            variant: this.isExpressAvailable ? 'secondary' : 'primary',
        };
    }
}
